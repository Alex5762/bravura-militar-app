import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getNextLearningActivity } from "@/lib/learning-repository";

export const runtime = "nodejs";

const TARGET_EXAMS = new Set(["ESA", "EsPCEx", "EEAr", "PM", "CBM", "GERAL"]);

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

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

    const requestedExam = typeof body?.targetExam === "string" ? body.targetExam : skill.target_exam;
    const targetExam = TARGET_EXAMS.has(requestedExam) ? requestedExam : skill.target_exam;

    const daysUntilExam =
      typeof body?.daysUntilExam === "number" && Number.isFinite(body.daysUntilExam)
        ? Math.max(0, Math.min(3650, body.daysUntilExam))
        : null;

    const prerequisiteGap = body?.prerequisiteGap === true;
    const recentActivityIds = Array.isArray(body?.recentActivityIds)
      ? body.recentActivityIds.filter((id: unknown): id is string => typeof id === "string").slice(0, 50)
      : [];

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

    return NextResponse.json({
      success: true,
      action: result.action,
      mastery: result.mastery,
      activity: result.activity,
    });
  } catch (error) {
    console.error("Erro no endpoint /api/learning/next:", error);
    return NextResponse.json({ error: "Não foi possível calcular a próxima atividade." }, { status: 500 });
  }
}
