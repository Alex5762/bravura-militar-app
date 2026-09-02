import { createClient } from "@/lib/supabase/client";
import {
  TafProfile,
  TafTest,
  TafCriterion,
  TafResult,
  CreateTafResultInput,
} from "@/types/taf";

/**
 * Busca todos os perfis de TAF ativos cadastrados no sistema.
 */
export async function getAllTafProfiles(): Promise<TafProfile[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("taf_profiles")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Erro ao carregar perfis de TAF:", error);
    return [];
  }

  return (data || []) as TafProfile[];
}

/**
 * Busca o perfil de TAF correspondente ao concurso e gênero do aluno.
 * Se não encontrar correspondência exata, busca o perfil padrão 'GERAL'.
 */
export async function getActiveTafProfile(
  targetExam?: string,
  gender: string = "masculino"
): Promise<TafProfile | null> {
  const supabase = createClient();

  if (targetExam) {
    const { data: exactProfile } = await supabase
      .from("taf_profiles")
      .select("*")
      .eq("target_exam", targetExam)
      .eq("gender", gender)
      .eq("is_active", true)
      .maybeSingle();

    if (exactProfile) return exactProfile as TafProfile;

    // Tenta unissex para o mesmo concurso
    const { data: unisexProfile } = await supabase
      .from("taf_profiles")
      .select("*")
      .eq("target_exam", targetExam)
      .eq("is_active", true)
      .maybeSingle();

    if (unisexProfile) return unisexProfile as TafProfile;
  }

  // Fallback para perfil GERAL
  const { data: generalProfile } = await supabase
    .from("taf_profiles")
    .select("*")
    .eq("target_exam", "GERAL")
    .eq("is_active", true)
    .maybeSingle();

  if (generalProfile) return generalProfile as TafProfile;

  // Qualquer primeiro perfil ativo
  const { data: firstProfile } = await supabase
    .from("taf_profiles")
    .select("*")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  return (firstProfile || null) as TafProfile | null;
}

/**
 * Busca todos os testes físicos associados a um perfil de TAF.
 */
export async function getTafTests(profileId: string): Promise<TafTest[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("taf_tests")
    .select("*")
    .eq("profile_id", profileId)
    .order("order_index", { ascending: true });

  if (error) {
    console.error("Erro ao buscar testes de TAF:", error);
    return [];
  }

  return (data || []) as TafTest[];
}

/**
 * Busca os critérios oficiais para uma lista de IDs de testes físicos.
 */
export async function getTafCriteria(testIds: string[]): Promise<TafCriterion[]> {
  if (!testIds || testIds.length === 0) return [];

  const supabase = createClient();
  const { data, error } = await supabase
    .from("taf_criteria")
    .select("*")
    .in("test_id", testIds);

  if (error) {
    console.error("Erro ao buscar critérios de TAF:", error);
    return [];
  }

  return (data || []) as TafCriterion[];
}

/**
 * Busca o histórico de resultados do aluno para os testes informados.
 */
export async function getUserTafResults(
  userId: string,
  testIds?: string[]
): Promise<TafResult[]> {
  if (!userId) return [];

  const supabase = createClient();
  let query = supabase
    .from("taf_results")
    .select("*")
    .eq("user_id", userId)
    .order("recorded_at", { ascending: false });

  if (testIds && testIds.length > 0) {
    query = query.in("test_id", testIds);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Erro ao buscar resultados do usuário:", error);
    return [];
  }

  return (data || []) as TafResult[];
}

/**
 * Registra manualmente um novo resultado de teste físico para o aluno autenticado.
 * A persistência define 'source = manual' obrigatoriamente.
 */
export async function createTafResult(
  userId: string,
  input: CreateTafResultInput
): Promise<TafResult> {
  if (!userId) {
    throw new Error("Usuário não autenticado.");
  }

  const supabase = createClient();
  const recordedAt = input.recordedAt
    ? new Date(input.recordedAt).toISOString()
    : new Date().toISOString();

  const { data, error } = await supabase
    .from("taf_results")
    .insert({
      user_id: userId,
      test_id: input.testId,
      value: input.value,
      attempt_number: input.attemptNumber || 1,
      source: "manual",
      notes: input.notes?.trim() || null,
      recorded_at: recordedAt,
    })
    .select("*")
    .single();

  if (error || !data) {
    console.error("Erro ao persistir resultado de TAF:", error);
    throw new Error(error?.message || "Falha ao registrar resultado de TAF.");
  }

  return data as TafResult;
}

/**
 * Exclui um resultado registrado pelo próprio aluno.
 */
export async function deleteTafResult(
  userId: string,
  resultId: string
): Promise<void> {
  if (!userId || !resultId) return;

  const supabase = createClient();
  const { error } = await supabase
    .from("taf_results")
    .delete()
    .eq("id", resultId)
    .eq("user_id", userId);

  if (error) {
    console.error("Erro ao excluir resultado de TAF:", error);
    throw new Error("Falha ao remover resultado.");
  }
}
