import { createClient } from "@/lib/supabase/client";
import {
  TafProfile,
  TafTest,
  TafCriterion,
  TafResult,
  CreateTafResultInput,
} from "@/types/taf";

/**
 * Retorna o ID do usuário autenticado na sessão atual.
 * Acesso ao Supabase fica encapsulado no Repository.
 */
export async function getAuthenticatedTafUserId(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user.id;
}

/**
 * Busca todos os perfis de TAF ativos cadastrados no sistema.
 */
export async function getAllTafProfiles(): Promise<TafProfile[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("taf_profiles")
    .select("id, target_exam, edital, profile_name, sex, category, age_min, age_max, active, created_at")
    .eq("active", true)
    .order("profile_name", { ascending: true });

  if (error) {
    console.error("Erro ao carregar perfis de TAF:", error);
    return [];
  }

  return (data || []) as TafProfile[];
}

/**
 * Busca um perfil específico de TAF por seu ID único.
 */
export async function getTafProfileById(profileId: string): Promise<TafProfile | null> {
  if (!profileId) return null;

  const supabase = createClient();
  const { data, error } = await supabase
    .from("taf_profiles")
    .select("id, target_exam, edital, profile_name, sex, category, age_min, age_max, active, created_at")
    .eq("id", profileId)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    console.error("Erro ao buscar perfil de TAF por ID:", error);
    return null;
  }

  return (data || null) as TafProfile | null;
}

/**
 * Busca um perfil de TAF através de correspondência determinística.
 * Nunca escolhe arbitrariamente entre múltiplos perfis.
 */
export async function findMatchingTafProfile(
  targetExam?: string,
  sex?: string
): Promise<TafProfile | null> {
  if (!targetExam) return null;

  const supabase = createClient();
  let query = supabase
    .from("taf_profiles")
    .select("id, target_exam, edital, profile_name, sex, category, age_min, age_max, active, created_at")
    .eq("target_exam", targetExam)
    .eq("active", true);

  if (sex) {
    query = query.eq("sex", sex);
  }

  const { data, error } = await query.order("profile_name", { ascending: true });

  if (error || !data || data.length !== 1) {
    return null;
  }

  return data[0] as TafProfile;
}

/**
 * Busca todos os testes físicos associados a um perfil de TAF canônico.
 */
export async function getTafTests(tafProfileId: string): Promise<TafTest[]> {
  if (!tafProfileId) return [];

  const supabase = createClient();
  const { data, error } = await supabase
    .from("taf_tests")
    .select("id, taf_profile_id, name, metric_type, unit, attempts_allowed, time_limit_seconds, sort_order, created_at")
    .eq("taf_profile_id", tafProfileId)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Erro ao buscar testes de TAF:", error);
    return [];
  }

  return (data || []) as TafTest[];
}

/**
 * Busca os critérios oficiais para uma lista de IDs de testes físicos.
 */
export async function getTafCriteria(tafTestIds: string[]): Promise<TafCriterion[]> {
  if (!tafTestIds || tafTestIds.length === 0) return [];

  const supabase = createClient();
  const { data, error } = await supabase
    .from("taf_criteria")
    .select("id, taf_test_id, minimum_value, maximum_value, direction, notes, created_at")
    .in("taf_test_id", tafTestIds);

  if (error) {
    console.error("Erro ao buscar critérios de TAF:", error);
    return [];
  }

  return (data || []) as TafCriterion[];
}

/**
 * Busca o histórico de resultados do aluno para os testes informados.
 * Isolamento rigoroso por user_id.
 * Ordenação determinística: realização primeiro, inserção como desempate.
 */
export async function getUserTafResults(
  userId: string,
  tafTestIds?: string[]
): Promise<TafResult[]> {
  if (!userId) return [];

  const supabase = createClient();
  let query = supabase
    .from("taf_results")
    .select("id, user_id, taf_test_id, attempt_number, value, recorded_at, source, notes, created_at")
    .eq("user_id", userId)
    .order("recorded_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (tafTestIds && tafTestIds.length > 0) {
    query = query.in("taf_test_id", tafTestIds);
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
 * Contrato append-only.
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
      taf_test_id: input.tafTestId,
      value: input.value,
      attempt_number: input.attemptNumber || 1,
      source: "manual",
      notes: input.notes?.trim() || null,
      recorded_at: recordedAt,
    })
    .select("id, user_id, taf_test_id, attempt_number, value, recorded_at, source, notes, created_at")
    .single();

  if (error || !data) {
    console.error("Erro ao persistir resultado de TAF:", error);
    throw new Error(error?.message || "Falha ao registrar resultado de TAF.");
  }

  return data as TafResult;
}
