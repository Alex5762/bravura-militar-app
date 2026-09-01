import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { evaluateEssayWithGemini } from "@/lib/gemini";
import { checkEssayQuota } from "@/lib/rate-limiter";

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
        { error: "Acesso não autorizado. Faça login para enviar redações." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { essayId, themeId, themeTitle, targetExam, content, lineCount } = body;

    let targetEssayId = essayId;
    let finalContent = content;
    let finalLineCount = lineCount;
    let finalThemeTitle = themeTitle;
    let finalTargetExam = targetExam;

    // Se a redação já existir no banco como rascunho/pendente, recupera dados
    if (targetEssayId) {
      const { data: existingEssay, error: fetchErr } = await supabase
        .from("essays")
        .select("*")
        .eq("id", targetEssayId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (fetchErr || !existingEssay) {
        return NextResponse.json(
          { error: "Redação não encontrada ou não pertence ao usuário." },
          { status: 404 }
        );
      }

      finalContent = content || existingEssay.content;
      finalLineCount = lineCount || existingEssay.line_count;
      finalThemeTitle = themeTitle || existingEssay.theme_title;
      finalTargetExam = targetExam || existingEssay.target_exam;
    }

    if (!finalContent || typeof finalContent !== "string" || finalContent.trim().length < 100) {
      return NextResponse.json(
        { error: "O texto da redação deve conter um desenvolvimento completo com no mínimo 100 caracteres." },
        { status: 400 }
      );
    }

    // Validação de número de linhas da banca militar (20 a 30 linhas)
    if (finalLineCount && (finalLineCount < 15 || finalLineCount > 35)) {
      return NextResponse.json(
        {
          error: `Número de linhas inválido (${finalLineCount} linhas). Os editais militares exigem entre 20 e 30 linhas (margem técnica aceita: 15 a 35).`,
        },
        { status: 400 }
      );
    }

    // 1. Verificação de Quota Mensal de Redações do Plano
    const { allowed, usedEssays, maxEssays } = await checkEssayQuota(supabase, user.id);
    if (!allowed) {
      return NextResponse.json(
        {
          error: `Você atingiu o limite de ${maxEssays} redações corrigidas neste mês. Seu saldo será renovado no próximo ciclo de faturamento.`,
        },
        { status: 429 }
      );
    }

    // 2. Se for nova submissão direta, cria registro com status 'pending'
    if (!targetEssayId) {
      const { data: newEssay, error: insertErr } = await supabase
        .from("essays")
        .insert({
          user_id: user.id,
          theme_id: themeId || null,
          theme_title: finalThemeTitle || "Tema Livre Militar",
          target_exam: finalTargetExam || "ESA",
          content: finalContent.trim(),
          line_count: finalLineCount || 25,
          status: "pending",
          submitted_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (insertErr || !newEssay) {
        console.error("Erro ao registrar redação:", insertErr);
        return NextResponse.json(
          { error: "Falha ao registrar a redação no banco de dados." },
          { status: 500 }
        );
      }
      targetEssayId = newEssay.id;
    } else {
      await supabase
        .from("essays")
        .update({
          content: finalContent.trim(),
          line_count: finalLineCount || 25,
          status: "pending",
          submitted_at: new Date().toISOString(),
        })
        .eq("id", targetEssayId);
    }

    // 3. Avaliação Estruturada via Google Gemini Flash 2.0
    const evaluation = await evaluateEssayWithGemini(
      finalThemeTitle || "Tema Militar",
      finalTargetExam || "ESA",
      finalContent.trim(),
      finalLineCount || 25
    );

    // 4. Gravação da Avaliação Oficial no Supabase
    const { data: updatedEssay, error: updateErr } = await supabase
      .from("essays")
      .update({
        status: "evaluated",
        scores: evaluation.scores,
        final_score: evaluation.finalScore,
        feedback_detailed: evaluation.feedbackDetailed,
        evaluated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", targetEssayId)
      .select("*")
      .single();

    if (updateErr) {
      console.error("Erro ao persistir avaliação da redação:", updateErr);
      return NextResponse.json(
        { error: "Erro ao salvar a nota da redação no banco de dados." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      essay: updatedEssay,
    });
  } catch (err: any) {
    console.error("Erro no endpoint /api/essays/evaluate:", err);
    return NextResponse.json(
      { error: "Erro interno no motor de avaliação de redação." },
      { status: 500 }
    );
  }
}
