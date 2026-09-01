import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateNextSrsReview } from "@/lib/flashcards";
import { UserFlashcardProgress } from "@/types";

export const runtime = "nodejs";

const RATINGS = new Set(["easy", "medium", "hard"]);

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });

    const body = await req.json().catch(() => null);
    const cardId = typeof body?.cardId === "string" ? body.cardId : "";
    const rating = typeof body?.rating === "string" ? body.rating : "";
    if (!cardId || !RATINGS.has(rating)) {
      return NextResponse.json({ error: "cardId e rating válido são obrigatórios." }, { status: 400 });
    }

    const { data: card, error: cardError } = await supabase
      .from("flashcards")
      .select("id, skill_id")
      .eq("id", cardId)
      .maybeSingle();
    if (cardError) throw cardError;
    if (!card) return NextResponse.json({ error: "Flashcard não encontrado." }, { status: 404 });

    const { data: prevProgress, error: progressError } = await supabase
      .from("user_flashcard_progress")
      .select("*")
      .eq("user_id", user.id)
      .eq("card_id", cardId)
      .maybeSingle();
    if (progressError) throw progressError;

    const nextSrs = calculateNextSrsReview(prevProgress as UserFlashcardProgress | null, rating as "easy" | "medium" | "hard");

    const { error: upsertError } = await supabase
      .from("user_flashcard_progress")
      .upsert({
        user_id: user.id,
        card_id: cardId,
        interval_days: nextSrs.intervalDays,
        ease_factor: nextSrs.easeFactor,
        repetitions: nextSrs.repetitions,
        next_review_at: nextSrs.nextReviewAt,
        last_reviewed_at: new Date().toISOString(),
      });
    if (upsertError) throw upsertError;

    if (card.skill_id) {
      const { error: evidenceError } = await supabase.rpc("record_flashcard_learning_evidence", {
        p_user_id: user.id,
        p_card_id: cardId,
        p_result: rating,
      });
      if (evidenceError) throw evidenceError;
    }

    return NextResponse.json({ success: true, cardId, rating, srs: nextSrs });
  } catch (error) {
    console.error("Erro no endpoint /api/flashcards/review:", error);
    return NextResponse.json({ error: "Não foi possível registrar a revisão." }, { status: 500 });
  }
}
