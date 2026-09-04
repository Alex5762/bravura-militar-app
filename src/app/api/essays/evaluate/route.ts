import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createAdminClient } from "@/lib/supabase/admin";
import { evaluateEssayWithGemini } from "@/lib/gemini";
import { checkEssayQuota } from "@/lib/rate-limiter";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let activeEssayId: string | null = null;
  let authenticatedUserId: string | null = null;

  try {
    const userSupabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => req.cookies.getAll(), setAll: () => {} } }
    );

    const { data: { user }, error: authError } = await userSupabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Acesso não autorizado. Faça login para enviar redações." }, { status: 401 });
    }

    authenticatedUserId = user.id;

    const body = await req.json();
    const { essayId, themeId, themeTitle, targetExam, content, lineCount } = body;

    let targetEssayId = essayId as string | undefined;
    let finalContent = content as string | undefined;
    let finalLineCount = lineCount as number | undefined;
    let finalThemeTitle = themeTitle as string | undefined;
    let finalTargetExam = targetExam as string | undefined;

    if (targetEssayId) {
      const { data: existingEssay, error: fetchErr } = await userSupabase
        .from("essays")
        .select("*")
        .eq("id", targetEssayId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (fetchErr || !existingEssay) {
        return NextResponse.json({ error: "Redação não encontrada ou não pertence ao usuário." }, { status: 404 });
      }

      if (existingEssay.status === "evaluating") {
        return NextResponse.json({ error: "Esta redação já está sendo avaliada." }, { status: 409 });
      }

      finalContent = content || existingEssay.content;
      finalLineCount = lineCount || existingEssay.line_count;
      finalThemeTitle = themeTitle || existingEssay.theme_title;
      finalTargetExam = targetExam || existingEssay.target_exam;
    }

    if (!finalContent || typeof finalContent !== "string" || finalContent.trim().length < 100) {
      return NextResponse.json({ error: "O texto da redação deve conter no mínimo 100 caracteres." }, { status: 400 });
    }

    if (finalLineCount && (finalLineCount < 20 || finalLineCount > 30)) {
      return NextResponse.json({ error: `Número de linhas inválido (${finalLineCount}). A redação deve ter entre 20 e 30 linhas.` }, { status: 400 });
    }

    const { allowed, maxEssays, reason } = await checkEssayQuota(userSupabase, user.id);
    if (!allowed) {
      if (reason === "no_active_subscription") {
        return NextResponse.json(
          { error: "Acesso não autorizado. É necessária uma assinatura ativa para enviar redações para correção." },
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
        { error: `Você atingiu o limite de ${maxEssays} redações corrigidas neste mês.` },
        { status: 429 }
      );
    }

    const adminSupabase = createAdminClient();

    if (!targetEssayId) {
      const { data: newEssay, error: insertErr } = await adminSupabase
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
        return NextResponse.json({ error: "Falha ao registrar a redação no banco de dados." }, { status: 500 });
      }
      targetEssayId = newEssay.id;
    } else {
      const { error: updatePendingErr } = await adminSupabase
        .from("essays")
        .update({
          content: finalContent.trim(),
          line_count: finalLineCount || 25,
          status: "pending",
          submitted_at: new Date().toISOString(),
        })
        .eq("id", targetEssayId)
        .eq("user_id", user.id);

      if (updatePendingErr) {
        return NextResponse.json({ error: "Falha ao preparar a redação para avaliação." }, { status: 500 });
      }
    }

    activeEssayId = targetEssayId || null;

    const { error: evaluatingErr } = await adminSupabase
      .from("essays")
      .update({ status: "evaluating", updated_at: new Date().toISOString() })
      .eq("id", targetEssayId)
      .eq("user_id", user.id)
      .eq("status", "pending");

    if (evaluatingErr) throw evaluatingErr;

    const evaluation = await evaluateEssayWithGemini(
      finalThemeTitle || "Tema Militar",
      finalTargetExam || "ESA",
      finalContent.trim(),
      finalLineCount || 25
    );

    const { data: updatedEssay, error: updateErr } = await adminSupabase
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
      .eq("user_id", user.id)
      .eq("status", "evaluating")
      .select("*")
      .single();

    if (updateErr || !updatedEssay) throw updateErr || new Error("ESSAY_FINALIZATION_FAILED");

    return NextResponse.json({ success: true, essay: updatedEssay });
  } catch (err) {
    console.error("Erro no endpoint /api/essays/evaluate:", err);

    if (activeEssayId) {
      try {
        const adminSupabase = createAdminClient();
        let query = adminSupabase
          .from("essays")
          .update({ status: "error", updated_at: new Date().toISOString() })
          .eq("id", activeEssayId);

        if (authenticatedUserId) {
          query = query.eq("user_id", authenticatedUserId);
        }

        await query;
      } catch (recoveryErr) {
        console.error("Erro ao registrar status de erro na redação:", recoveryErr);
      }
    }

    return NextResponse.json({ error: "Não foi possível concluir a avaliação. A redação foi marcada para nova tentativa segura." }, { status: 502 });
  }
}
