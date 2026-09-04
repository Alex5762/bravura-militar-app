import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { resolveUsageTokens, streamGeminiChat } from "@/lib/gemini";
import { getSocraticTutorSystemPrompt } from "@/lib/ai-prompts";
import { checkTokenQuota } from "@/lib/rate-limiter";
import { AIChatContext } from "@/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => req.cookies.getAll(),
          setAll: () => {},
        },
      }
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Acesso não autorizado. Faça login para usar o Tutor IA." },
        { status: 401 }
      );
    }

    // 1. Verificação de Quota de Tokens
    const { allowed, usedTokens, maxTokens, reason } = await checkTokenQuota(
      supabase,
      user.id
    );

    if (!allowed) {
      if (reason === "no_active_subscription") {
        return NextResponse.json(
          { error: "Acesso não autorizado. É necessária uma assinatura ativa para utilizar o Tutor IA." },
          { status: 403 }
        );
      }
      if (reason === "unknown_plan") {
        return NextResponse.json(
          { error: "Plano de assinatura não reconhecido." },
          { status: 403 }
        );
      }
      if (reason === "plan_resolution_error") {
        return NextResponse.json(
          { error: "Falha ao verificar os limites do plano." },
          { status: 503 }
        );
      }
      return NextResponse.json(
        {
          error: `Limite mensal de tokens de IA atingido (${usedTokens.toLocaleString("pt-BR")} / ${maxTokens.toLocaleString("pt-BR")}). Seu saldo será renovado no próximo ciclo do plano.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const {
      conversationId: rawConversationId,
      message,
      context,
    }: {
      conversationId?: string;
      message: string;
      context?: AIChatContext;
    } = body;

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json(
        { error: "A mensagem enviada não pode estar vazia." },
        { status: 400 }
      );
    }

    let conversationId = rawConversationId;

    // 2. Criação ou validação da conversa
    if (!conversationId) {
      const title =
        message.length > 40 ? message.slice(0, 40) + "..." : message;
      const { data: newConv, error: convError } = await supabase
        .from("ai_conversations")
        .insert({
          user_id: user.id,
          title,
          context_type: context?.contextType || "general",
          context_id: context?.lessonTitle || context?.questionStatement ? "contextual" : null,
          target_exam: context?.targetExam || "ESA",
        })
        .select("id")
        .single();

      if (convError || !newConv) {
        console.error("Erro ao criar conversa:", convError);
        return NextResponse.json(
          { error: "Erro ao inicializar conversa com a IA." },
          { status: 500 }
        );
      }
      conversationId = newConv.id;
    }

    // 3. Busca histórico prévio (somente mensagens anteriores a este turno)
    const { data: pastMessages } = await supabase
      .from("ai_messages")
      .select("sender, content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(10);

    const history = (pastMessages || []).map((m: any) => ({
      sender: m.sender as "user" | "assistant",
      content: m.content as string,
    }));

    // 4. Salva a mensagem do usuário no banco.
    // REGRA DE CONTRATO (CORREÇÃO 02A): tokens_used = 0 na mensagem do usuário para evitar
    // dupla contagem. A autoridade de consumo da interação é o custo total da chamada ao
    // provedor (prompt + geração + raciocínio), registrado integralmente na mensagem do assistente.
    await supabase.from("ai_messages").insert({
      conversation_id: conversationId,
      sender: "user",
      content: message.trim(),
      tokens_used: 0,
    });

    // 5. Monta o system prompt socrático com o contexto atual
    const systemPrompt = getSocraticTutorSystemPrompt(context);

    // 6. Inicia o stream SSE com o Gemini e persiste a resposta do assistente ao concluir com sucesso
    const stream = await streamGeminiChat(systemPrompt, history, message.trim(), {
      onComplete: async ({ fullText, usageMetadata }) => {
        // A autoridade de consumo da chamada é totalTokenCount do usageMetadata (ou soma de componentes/fallback)
        const tokensUsed = resolveUsageTokens(usageMetadata);
        await supabase.from("ai_messages").insert({
          conversation_id: conversationId,
          sender: "assistant",
          content: fullText,
          tokens_used: tokensUsed,
        });
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Conversation-Id": conversationId || "",
      },
    });
  } catch (err: any) {
    console.error("Erro no endpoint /api/ai/chat:", err);
    return NextResponse.json(
      { error: "Erro interno no processamento do chat com IA." },
      { status: 500 }
    );
  }
}
