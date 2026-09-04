export interface PlanLimits {
  monthlyTokens: number;
  monthlyEssays: number;
}

export type QuotaReason =
  | "ok"
  | "quota_exhausted"
  | "no_active_subscription"
  | "unknown_plan"
  | "plan_resolution_error";

export interface PlanResolution {
  plan: string | null;
  limits: PlanLimits | null;
  reason: QuotaReason;
}

export interface TokenQuotaCheckResult {
  allowed: boolean;
  reason: QuotaReason;
  usedTokens: number;
  maxTokens: number;
}

export interface EssayQuotaCheckResult {
  allowed: boolean;
  reason: QuotaReason;
  usedEssays: number;
  maxEssays: number;
}

export const PLAN_LIMITS: Record<string, PlanLimits> = {
  esa: {
    monthlyTokens: 500000,
    monthlyEssays: 8,
  },
  "combo-forcas-armadas": {
    monthlyTokens: 1000000,
    monthlyEssays: 16,
  },
  "acesso-total": {
    monthlyTokens: 2000000,
    monthlyEssays: 30,
  },
};

/**
 * Função pura para resolver limites a partir de um slug de plano.
 * Segue política fail-closed: sem assinatura ou slug desconhecido não recebem cotas.
 */
export function resolvePlanFromSlug(slug?: string | null): PlanResolution {
  if (!slug || typeof slug !== "string" || slug.trim() === "") {
    return { plan: null, limits: null, reason: "no_active_subscription" };
  }

  const normalizedSlug = slug.toLowerCase().trim();
  const limits = PLAN_LIMITS[normalizedSlug];

  if (!limits) {
    return { plan: normalizedSlug, limits: null, reason: "unknown_plan" };
  }

  return { plan: normalizedSlug, limits, reason: "ok" };
}

/**
 * Obtém a resolução do plano ativo do usuário
 */
export async function getUserPlanResolution(
  supabase: any,
  userId: string
): Promise<PlanResolution> {
  try {
    const { data: sub, error } = await supabase
      .from("subscriptions")
      .select("plans(slug)")
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();

    if (error) {
      console.error("Erro ao verificar assinatura do usuário:", error);
      return { plan: null, limits: null, reason: "plan_resolution_error" };
    }

    if (!sub || !sub.plans) {
      return { plan: null, limits: null, reason: "no_active_subscription" };
    }

    const planSlug = (sub.plans as any)?.slug;
    return resolvePlanFromSlug(planSlug);
  } catch (err) {
    console.error("Exceção ao resolver plano do usuário:", err);
    return { plan: null, limits: null, reason: "plan_resolution_error" };
  }
}

/**
 * Obtém os limites contratuais do plano ativo do usuário (ou null se não tiver plano válido)
 */
export async function getUserPlanLimits(
  supabase: any,
  userId: string
): Promise<PlanLimits | null> {
  const resolution = await getUserPlanResolution(supabase, userId);
  return resolution.limits;
}

/**
 * Verifica se o usuário ainda possui saldo de tokens para consultas à IA no mês corrente.
 * A soma mensal considera estritamente as mensagens de sender="assistant" criadas no mês atual,
 * somando o valor de tokens_used registrado em cada interação concluída.
 * Evita dupla contagem do user e registros de chamadas incompletas.
 * Fail-closed: se não houver assinatura ativa válida ou ocorrer erro, allowed = false.
 */
export async function checkTokenQuota(
  supabase: any,
  userId: string
): Promise<TokenQuotaCheckResult> {
  const planRes = await getUserPlanResolution(supabase, userId);

  if (planRes.reason !== "ok" || !planRes.limits) {
    return {
      allowed: false,
      reason: planRes.reason,
      usedTokens: 0,
      maxTokens: 0,
    };
  }

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  // 1. Busca IDs das conversas pertencentes ao usuário
  const { data: userConvs, error: convError } = await supabase
    .from("ai_conversations")
    .select("id")
    .eq("user_id", userId);

  if (convError) {
    console.error("Erro ao consultar ai_conversations para quota de tokens:", convError);
    return {
      allowed: false,
      reason: "plan_resolution_error",
      usedTokens: 0,
      maxTokens: planRes.limits.monthlyTokens,
    };
  }

  const convIds = (userConvs || []).map((c: any) => c.id);

  if (convIds.length === 0) {
    return {
      allowed: true,
      reason: "ok",
      usedTokens: 0,
      maxTokens: planRes.limits.monthlyTokens,
    };
  }

  // 2. Busca mensagens concluídas do assistente no mês vigente
  const { data: messages, error: msgError } = await supabase
    .from("ai_messages")
    .select("tokens_used")
    .in("conversation_id", convIds)
    .eq("sender", "assistant")
    .gte("created_at", startOfMonth.toISOString());

  if (msgError) {
    console.error("Erro ao consultar ai_messages para quota de tokens:", msgError);
    return {
      allowed: false,
      reason: "plan_resolution_error",
      usedTokens: 0,
      maxTokens: planRes.limits.monthlyTokens,
    };
  }

  const usedTokens = (messages || []).reduce(
    (acc: number, msg: any) =>
      acc + (typeof msg.tokens_used === "number" ? msg.tokens_used : 0),
    0
  );

  const allowed = usedTokens < planRes.limits.monthlyTokens;

  return {
    allowed,
    reason: allowed ? "ok" : "quota_exhausted",
    usedTokens,
    maxTokens: planRes.limits.monthlyTokens,
  };
}

/**
 * Verifica se o usuário ainda possui cota para envio de redação no mês corrente.
 * Fail-closed: se não houver assinatura ativa válida ou ocorrer erro, allowed = false.
 */
export async function checkEssayQuota(
  supabase: any,
  userId: string
): Promise<EssayQuotaCheckResult> {
  const planRes = await getUserPlanResolution(supabase, userId);

  if (planRes.reason !== "ok" || !planRes.limits) {
    return {
      allowed: false,
      reason: planRes.reason,
      usedEssays: 0,
      maxEssays: 0,
    };
  }

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count, error } = await supabase
    .from("essays")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .neq("status", "rejected")
    .gte("created_at", startOfMonth.toISOString());

  if (error) {
    console.error("Erro ao consultar essays para quota:", error);
    return {
      allowed: false,
      reason: "plan_resolution_error",
      usedEssays: 0,
      maxEssays: planRes.limits.monthlyEssays,
    };
  }

  const usedEssays = count || 0;
  const allowed = usedEssays < planRes.limits.monthlyEssays;

  return {
    allowed,
    reason: allowed ? "ok" : "quota_exhausted",
    usedEssays,
    maxEssays: planRes.limits.monthlyEssays,
  };
}
