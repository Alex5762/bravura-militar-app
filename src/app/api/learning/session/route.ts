import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getNextLearningActivity } from "@/lib/learning-repository";

export const runtime = "nodejs";

const MAX_DAYS = 3650;
const MAX_RECENT_IDS = 50;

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

    const { data: skill, error: skillError } = await supabase
      .from("skills")
      .select("id, target_exam, exam_relevance")
      .eq("id", skillId)
      .maybeSingle();

    if (skillError) throw skillError;
    if (!skill) {
      return NextResponse.json({ error: "Habilidade não encontrada." }, { status: 404 });
    }

    // Contexto do exame é determinado pelo vínculo da habilidade. O cliente
    // não pode elevar artificialmente a relevância da habilidade.
    const targetExam = skill.target_exam;
    const daysUntilExam =
      typeof body?.daysUntilExam === "number" && Number.isFinite(body.daysUntilExam)
        ? Math.max(0, Math.min(MAX_DAYS, body.daysUntilExam))
        : null;

    const recentActivityIds = Array.isArray(body?.recentActivityIds)
      ? body.recentActivityIds
          .filter((id: unknown): id is string => typeof id === "string")
          .slice(0, MAX_RECENT_IDS)
      : [];

    // Diagnóstico de pré-requisito é derivado no servidor.
    let prerequisiteGap = false;
    const { data: parentSkills, error: parentError } = await supabase
      .from("skills")
      .select("id")
      .eq("parent_skill_id", skillId)
      .limit(20);

    if (parentError) throw parentError;

    if (parentSkills?.length) {
      const { data: parentMastery, error: masteryError } = await supabase
        .from("skill_mastery")
        .select("skill_id, state")
        .eq("user_id", user.id)
        .in("skill_id", parentSkills.map((item) => item.id));

      if (masteryError) throw masteryError;
      prerequisiteGap = parentSkills.some(
        (parent) => !parentMastery?.some(
          (mastery) => mastery.skill_id === parent.id && mastery.state === "consolidated"
        )
      );
    }

    const result = await getNextLearningActivity({
      userId: user.id,
      skillId,
      targetExam,
      daysUntilExam,
      examRelevance: Number(skill.exam_relevance) || 3,
      recentErrors: 0,
      prerequisiteGap,
      recentActivityIds,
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

    const { data: sessionId, error: rpcError } = await supabase.rpc("create_exam_session_rpc", {
      p_target_exam: targetExam,
      p_subjects: null,
      p_difficulty: result.activity.difficulty ?? null,
      p_question_count: 1,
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
