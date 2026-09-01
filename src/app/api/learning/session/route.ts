import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getNextLearningActivity } from "@/lib/learning-repository";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const skillId = typeof body?.skillId === "string" ? body.skillId : "";
    if (!skillId) {
      return NextResponse.json({ error: "skillId é obrigatório." }, { status: 400 });
    }

    const result = await getNextLearningActivity({
      userId: user.id,
      skillId,
      targetExam: typeof body?.targetExam === "string" ? body.targetExam : "GERAL",
      daysUntilExam: typeof body?.daysUntilExam === "number" ? body.daysUntilExam : null,
      examRelevance: 3,
      recentErrors: 0,
      prerequisiteGap: false,
      recentActivityIds: Array.isArray(body?.recentActivityIds)
        ? body.recentActivityIds.filter((id: unknown): id is string => typeof id === "string").slice(0, 50)
        : [],
    });

    if (!result.activity) {
      return NextResponse.json({ error: "Nenhuma atividade disponível para esta habilidade." }, { status: 404 });
    }

    if (result.activity.type !== "question") {
      return NextResponse.json({
        success: true,
        action: result.action,
        mastery: result.mastery,
        activity: result.activity,
        sessionId: null,
      });
    }

    const questionCount = 1;
    const { data: sessionId, error: rpcError } = await supabase.rpc("create_exam_session_rpc", {
      p_target_exam: result.activity.exam ?? "GERAL",
      p_subjects: null,
      p_difficulty: result.activity.difficulty ?? null,
      p_question_count: questionCount,
      p_time_limit_seconds: 180,
      p_exam_type: "treino_rapido",
      p_recovery_question_ids: [result.activity.id],
    });

    if (rpcError) throw rpcError;

    return NextResponse.json({
      success: true,
      action: result.action,
      mastery: result.mastery,
      activity: result.activity,
      sessionId,
    });
  } catch (error) {
    console.error("Erro no endpoint /api/learning/session:", error);
    return NextResponse.json({ error: "Não foi possível iniciar o treino adaptativo." }, { status: 500 });
  }
}
