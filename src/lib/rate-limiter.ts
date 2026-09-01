import { createClient } from "@supabase/supabase-js";

export interface PlanLimits {
  monthlyTokens: number;
  monthlyEssays: number;
}

export const PLAN_LIMITS: Record<string, PlanLimits> = {
  esa: {
    monthlyTokens: 500000,
    monthlyEssays: 8,
  },
  combo: {
    monthlyTokens: 1000000,
    monthlyEssays: 16,
  },
  total: {
    monthlyTokens: 2000000,
    monthlyEssays: 30,
  },
  default: {
    monthlyTokens: 500000,
    monthlyEssays: 8,
  },
};

/**
 * Obtém os limites contratuais do plano ativo do usuário
 */
export async function getUserPlanLimits(
  supabase: any,
  userId: string
): Promise<PlanLimits> {
  try {
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("plans(slug)")
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();

    const planSlug = (sub?.plans as any)?.slug?.toLowerCase() || "default";
    return PLAN_LIMITS[planSlug] || PLAN_LIMITS.default;
  } catch (err) {
    console.error("Erro ao verificar plano do usuário:", err);
    return PLAN_LIMITS.default;
  }
}

/**
 * Verifica se o usuário ainda possui saldo de tokens para consultas à IA
 */
export async function checkTokenQuota(
  supabase: any,
  userId: string
): Promise<{ allowed: boolean; usedTokens: number; maxTokens: number }> {
  const limits = await getUserPlanLimits(supabase, userId);

  const { data: stats } = await supabase
    .from("user_stats")
    .select("total_tokens_used")
    .eq("user_id", userId)
    .maybeSingle();

  const usedTokens = stats?.total_tokens_used || 0;
  const allowed = usedTokens < limits.monthlyTokens;

  return {
    allowed,
    usedTokens,
    maxTokens: limits.monthlyTokens,
  };
}

/**
 * Verifica se o usuário ainda possui cota para envio de redação no mês corrente
 */
export async function checkEssayQuota(
  supabase: any,
  userId: string
): Promise<{ allowed: boolean; usedEssays: number; maxEssays: number }> {
  const limits = await getUserPlanLimits(supabase, userId);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count, error } = await supabase
    .from("essays")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .neq("status", "rejected")
    .gte("created_at", startOfMonth.toISOString());

  const usedEssays = count || 0;
  const allowed = usedEssays < limits.monthlyEssays;

  return {
    allowed,
    usedEssays,
    maxEssays: limits.monthlyEssays,
  };
}
