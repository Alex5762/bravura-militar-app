import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PLAN_LIMITS,
  checkEssayQuota,
  checkTokenQuota,
  getUserPlanLimits,
  getUserPlanResolution,
  resolvePlanFromSlug,
} from "../rate-limiter";

describe("Rate Limiter — Resolução Canônica de Planos e Fail-Closed", () => {
  it("esa: deve resolver limites canônicos de 500k tokens e 8 redações", () => {
    const res = resolvePlanFromSlug("esa");
    expect(res.reason).toBe("ok");
    expect(res.limits).toEqual(PLAN_LIMITS.esa);
    expect(res.limits?.monthlyTokens).toBe(500000);
    expect(res.limits?.monthlyEssays).toBe(8);
  });

  it("combo-forcas-armadas: deve resolver limites canônicos de 1M tokens e 16 redações", () => {
    const res = resolvePlanFromSlug("combo-forcas-armadas");
    expect(res.reason).toBe("ok");
    expect(res.limits).toEqual(PLAN_LIMITS["combo-forcas-armadas"]);
    expect(res.limits?.monthlyTokens).toBe(1000000);
    expect(res.limits?.monthlyEssays).toBe(16);
  });

  it("acesso-total: deve resolver limites canônicos de 2M tokens e 30 redações", () => {
    const res = resolvePlanFromSlug("acesso-total");
    expect(res.reason).toBe("ok");
    expect(res.limits).toEqual(PLAN_LIMITS["acesso-total"]);
    expect(res.limits?.monthlyTokens).toBe(2000000);
    expect(res.limits?.monthlyEssays).toBe(30);
  });

  it("sem assinatura (null/undefined/empty): deve retornar no_active_subscription e NÃO conceder limites", () => {
    expect(resolvePlanFromSlug(null).reason).toBe("no_active_subscription");
    expect(resolvePlanFromSlug(null).limits).toBeNull();

    expect(resolvePlanFromSlug(undefined).reason).toBe("no_active_subscription");
    expect(resolvePlanFromSlug("").reason).toBe("no_active_subscription");
    expect(resolvePlanFromSlug("   ").reason).toBe("no_active_subscription");
  });

  it("slug desconhecido ou legado (ex: combo, total, plano-invalido): deve retornar unknown_plan (fail-closed)", () => {
    const resUnknown = resolvePlanFromSlug("plano-inexistente");
    expect(resUnknown.reason).toBe("unknown_plan");
    expect(resUnknown.limits).toBeNull();

    // Slugs legados incorretos não recebem fallback silencioso
    expect(resolvePlanFromSlug("combo").reason).toBe("unknown_plan");
    expect(resolvePlanFromSlug("total").reason).toBe("unknown_plan");
  });
});

describe("Rate Limiter — Verificação de Cotas de Usuário com Supabase Mock", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("usuário sem assinatura ativa: checkTokenQuota e checkEssayQuota devem ser negados com no_active_subscription", async () => {
    const mockSupabase = {
      from: () => ({
        select: () => ({
          eq: () => ({
            eq: () => ({
              maybeSingle: async () => ({ data: null, error: null }),
            }),
          }),
        }),
      }),
    };

    const tokenRes = await checkTokenQuota(mockSupabase, "user-123");
    expect(tokenRes.allowed).toBe(false);
    expect(tokenRes.reason).toBe("no_active_subscription");
    expect(tokenRes.maxTokens).toBe(0);

    const essayRes = await checkEssayQuota(mockSupabase, "user-123");
    expect(essayRes.allowed).toBe(false);
    expect(essayRes.reason).toBe("no_active_subscription");
    expect(essayRes.maxEssays).toBe(0);
  });

  it("erro no banco ao buscar assinatura: deve negar acesso com plan_resolution_error (fail-closed)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const mockSupabase = {
      from: () => ({
        select: () => ({
          eq: () => ({
            eq: () => ({
              maybeSingle: async () => ({ data: null, error: new Error("DB connection error") }),
            }),
          }),
        }),
      }),
    };

    const tokenRes = await checkTokenQuota(mockSupabase, "user-123");
    expect(tokenRes.allowed).toBe(false);
    expect(tokenRes.reason).toBe("plan_resolution_error");

    const essayRes = await checkEssayQuota(mockSupabase, "user-123");
    expect(essayRes.allowed).toBe(false);
    expect(essayRes.reason).toBe("plan_resolution_error");
  });

  it("usuário sem conversas criadas: deve retornar 0 tokens consumidos e liberar acesso", async () => {
    const mockSupabase = {
      from: (table: string) => {
        if (table === "subscriptions") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { plans: { slug: "esa" } },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "ai_conversations") {
          return {
            select: () => ({
              eq: async () => ({ data: [], error: null }),
            }),
          };
        }
        return {};
      },
    };

    const res = await checkTokenQuota(mockSupabase, "user-123");
    expect(res.allowed).toBe(true);
    expect(res.reason).toBe("ok");
    expect(res.usedTokens).toBe(0);
    expect(res.maxTokens).toBe(500000);
  });

  it("Caso D: 2 assistant messages completas no mês (100 + 200) -> usedTokens = 300", async () => {
    const mockSupabase = {
      from: (table: string) => {
        if (table === "subscriptions") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { plans: { slug: "esa" } },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "ai_conversations") {
          return {
            select: () => ({
              eq: async () => ({ data: [{ id: "conv-1" }], error: null }),
            }),
          };
        }
        if (table === "ai_messages") {
          return {
            select: () => ({
              in: () => ({
                eq: () => ({
                  gte: async () => ({
                    data: [{ tokens_used: 100 }, { tokens_used: 200 }],
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        return {};
      },
    };

    const res = await checkTokenQuota(mockSupabase, "user-123");
    expect(res.allowed).toBe(true);
    expect(res.reason).toBe("ok");
    expect(res.usedTokens).toBe(300);
    expect(res.maxTokens).toBe(500000);
  });

  it("Caso E: mensagens user não devem entrar na contagem (query filtra estritamente sender = assistant)", async () => {
    let capturedSenderFilter = "";
    const mockSupabase = {
      from: (table: string) => {
        if (table === "subscriptions") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { plans: { slug: "esa" } },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "ai_conversations") {
          return {
            select: () => ({
              eq: async () => ({ data: [{ id: "conv-1" }], error: null }),
            }),
          };
        }
        if (table === "ai_messages") {
          return {
            select: () => ({
              in: () => ({
                eq: (_col: string, val: string) => {
                  capturedSenderFilter = val;
                  return {
                    gte: async () => ({
                      data: [{ tokens_used: 250 }],
                      error: null,
                    }),
                  };
                },
              }),
            }),
          };
        }
        return {};
      },
    };

    const res = await checkTokenQuota(mockSupabase, "user-123");
    expect(capturedSenderFilter).toBe("assistant");
    expect(res.usedTokens).toBe(250);
  });

  it("Caso F: filtro temporal gte(startOfMonth) garante que mensagens de meses anteriores não entram na soma", async () => {
    let capturedGteFilter = "";
    const mockSupabase = {
      from: (table: string) => {
        if (table === "subscriptions") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { plans: { slug: "esa" } },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "ai_conversations") {
          return {
            select: () => ({
              eq: async () => ({ data: [{ id: "conv-1" }], error: null }),
            }),
          };
        }
        if (table === "ai_messages") {
          return {
            select: () => ({
              in: () => ({
                eq: () => ({
                  gte: async (_col: string, val: string) => {
                    capturedGteFilter = val;
                    return { data: [{ tokens_used: 500 }], error: null };
                  },
                }),
              }),
            }),
          };
        }
        return {};
      },
    };

    const res = await checkTokenQuota(mockSupabase, "user-123");
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    expect(capturedGteFilter).toBe(startOfMonth.toISOString());
    expect(res.usedTokens).toBe(500);
  });

  it("Caso G: quota_exhausted quando o total de tokens atinge ou ultrapassa o limite mensal do plano", async () => {
    const mockSupabase = {
      from: (table: string) => {
        if (table === "subscriptions") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { plans: { slug: "esa" } },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "ai_conversations") {
          return {
            select: () => ({
              eq: async () => ({ data: [{ id: "conv-1" }], error: null }),
            }),
          };
        }
        if (table === "ai_messages") {
          return {
            select: () => ({
              in: () => ({
                eq: () => ({
                  gte: async () => ({
                    data: [{ tokens_used: 300000 }, { tokens_used: 200001 }],
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "essays") {
          return {
            select: () => ({
              eq: () => ({
                neq: () => ({
                  gte: async () => ({ count: 8, error: null }),
                }),
              }),
            }),
          };
        }
        return {};
      },
    };

    const tokenRes = await checkTokenQuota(mockSupabase, "user-123");
    expect(tokenRes.allowed).toBe(false);
    expect(tokenRes.reason).toBe("quota_exhausted");
    expect(tokenRes.usedTokens).toBe(500001);
    expect(tokenRes.maxTokens).toBe(500000);

    const essayRes = await checkEssayQuota(mockSupabase, "user-123");
    expect(essayRes.allowed).toBe(false);
    expect(essayRes.reason).toBe("quota_exhausted");
  });

  it("erro ao consultar ai_conversations ou ai_messages: deve retornar plan_resolution_error (fail-closed)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const mockSupabaseErrorConvs = {
      from: (table: string) => {
        if (table === "subscriptions") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { plans: { slug: "esa" } },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "ai_conversations") {
          return {
            select: () => ({
              eq: async () => ({ data: null, error: new Error("DB error") }),
            }),
          };
        }
        return {};
      },
    };

    const res = await checkTokenQuota(mockSupabaseErrorConvs, "user-123");
    expect(res.allowed).toBe(false);
    expect(res.reason).toBe("plan_resolution_error");
  });
});
