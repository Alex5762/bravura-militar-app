import { createClient } from "@/lib/supabase/server";
import { TafResult, TafTest, CreateTafResultInput } from "@/types/taf";

/**
 * Repository de TAF para Route Handlers/Server Components.
 * O acesso ao Supabase fica encapsulado aqui; a UI/API não acessa o banco diretamente.
 */
export async function getAuthenticatedTafUserId(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user.id;
}

export async function getTafTestById(testId: string): Promise<TafTest | null> {
  if (!testId) return null;

  const supabase = createClient();
  const { data, error } = await supabase
    .from("taf_tests")
    .select(
      "id, taf_profile_id, name, metric_type, unit, attempts_allowed, time_limit_seconds, sort_order, created_at"
    )
    .eq("id", testId)
    .maybeSingle();

  if (error || !data) return null;
  return data as TafTest;
}

export async function createTafResult(
  userId: string,
  input: CreateTafResultInput
): Promise<TafResult> {
  if (!userId) throw new Error("Usuário não autenticado.");

  const supabase = createClient();
  const recordedAt = input.recordedAt
    ? new Date(input.recordedAt).toISOString()
    : new Date().toISOString();

  const { data, error } = await supabase
    .from("taf_results")
    .insert({
      user_id: userId,
      taf_test_id: input.tafTestId,
      value: input.value,
      attempt_number: input.attemptNumber || 1,
      source: "manual",
      notes: input.notes?.trim() || null,
      recorded_at: recordedAt,
    })
    .select(
      "id, user_id, taf_test_id, attempt_number, value, recorded_at, source, notes, created_at"
    )
    .single();

  if (error || !data) {
    console.error("Erro ao persistir resultado de TAF:", error);
    throw new Error(error?.message || "Falha ao registrar resultado de TAF.");
  }

  return data as TafResult;
}
