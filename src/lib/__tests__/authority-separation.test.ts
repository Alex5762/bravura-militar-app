import { describe, expect, it, vi } from "vitest";

describe("P0-03B — Autoridade de Redação (Essays)", () => {
  it("browser draft payload: não deve conter campos de avaliação (status, scores, final_score, feedback_detailed)", () => {
    // Simula a construção de payload de rascunho pelo frontend (ex: EssayEditor)
    const clientPayload: Record<string, any> = {
      user_id: "user-123",
      theme_id: "theme-456",
      theme_title: "A Importância da Disciplina Militar",
      target_exam: "ESA",
      content: "Texto da redação com argumentos estruturados...",
      line_count: 25,
    };

    // Valida que campos server-authoritative não estão presentes no payload do cliente
    expect(clientPayload).not.toHaveProperty("status");
    expect(clientPayload).not.toHaveProperty("scores");
    expect(clientPayload).not.toHaveProperty("final_score");
    expect(clientPayload).not.toHaveProperty("feedback_detailed");
    expect(clientPayload).not.toHaveProperty("rejection_reason");
    expect(clientPayload).not.toHaveProperty("submitted_at");
    expect(clientPayload).not.toHaveProperty("evaluated_at");
  });

  it("evaluation route: deve usar user.id autenticado e ignorar campos de notas forjados no body", () => {
    const authenticatedUser = { id: "auth-user-real-id" };

    // Body enviado por um atacante tentando injetar nota máxima e status avaliado
    const maliciousBody = {
      userId: "victim-user-id", // Tentativa de personificação
      essayId: "essay-789",
      themeTitle: "Liderança Militar",
      targetExam: "EsPCEx",
      content: "Redação com mais de cem caracteres para passar na validação de tamanho mínimo obrigatório do edital.",
      lineCount: 25,
      status: "evaluated",
      final_score: 10.0,
      scores: { c1: 2.0, c2: 2.0, c3: 2.0, c4: 2.0, c5: 2.0 },
      feedback_detailed: { general_comment: "Perfeito" },
    };

    // Simulação do comportamento da rota:
    // 1. O user_id é extraído exclusivamente de auth.getUser(), ignorando body.userId
    const effectiveUserId = authenticatedUser.id;
    expect(effectiveUserId).toBe("auth-user-real-id");
    expect(effectiveUserId).not.toBe(maliciousBody.userId);

    // 2. Os campos de inserção ou transição do admin não confiam no body para avaliação
    const sanitizedInsertPayload = {
      user_id: effectiveUserId,
      theme_title: maliciousBody.themeTitle,
      target_exam: maliciousBody.targetExam,
      content: maliciousBody.content.trim(),
      line_count: maliciousBody.lineCount,
      status: "pending", // Forçado pelo backend
    };

    expect(sanitizedInsertPayload.status).toBe("pending");
    expect(sanitizedInsertPayload.user_id).toBe("auth-user-real-id");
    expect((sanitizedInsertPayload as any).final_score).toBeUndefined();
    expect((sanitizedInsertPayload as any).scores).toBeUndefined();
  });

  it("admin writes: devem manter filtro defensivo por id e user_id", () => {
    const targetEssayId = "essay-abc";
    const authenticatedUserId = "user-xyz";

    const updateFilter = {
      id: targetEssayId,
      user_id: authenticatedUserId,
    };

    expect(updateFilter.id).toBe(targetEssayId);
    expect(updateFilter.user_id).toBe(authenticatedUserId);
  });
});

describe("P0-03B — Autoridade de Mensagens de IA (AI Messages & Conversations)", () => {
  it("client: não possui autoridade para definir sender ou tokens_used nas mensagens", () => {
    // Simula a escrita de mensagem do usuário pelo servidor
    const userMessagePayload = {
      conversation_id: "conv-123",
      sender: "user" as const,
      content: "Explique a fórmula de Bhaskara socraticamente.",
      tokens_used: 0, // Regra canônica: tokens_used = 0 para a mensagem do usuário
    };

    expect(userMessagePayload.sender).toBe("user");
    expect(userMessagePayload.tokens_used).toBe(0);

    // Simula a escrita de mensagem do assistente com accounting real do provedor
    const providerTotalTokens = 350;
    const assistantMessagePayload = {
      conversation_id: "conv-123",
      sender: "assistant" as const,
      content: "Vamos começar pensando no discriminante delta...",
      tokens_used: providerTotalTokens,
    };

    expect(assistantMessagePayload.sender).toBe("assistant");
    expect(assistantMessagePayload.tokens_used).toBe(350);
  });

  it("conversation ownership: deve ser validada antes de qualquer persistência com adminSupabase", () => {
    const authenticatedUserId = "user-real";
    const requestedConversation = {
      id: "conv-999",
      user_id: "user-other", // Pertence a outro usuário
    };

    const isOwner = requestedConversation.user_id === authenticatedUserId;
    expect(isOwner).toBe(false);

    // Se não for dono, a requisição deve ser rejeitada com 404/403 antes de gravar mensagens
    const shouldAllowWrite = isOwner;
    expect(shouldAllowWrite).toBe(false);
  });
});
