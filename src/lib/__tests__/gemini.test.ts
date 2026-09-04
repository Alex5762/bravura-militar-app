import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_GEMINI_MODEL,
  getGeminiApiKey,
  getGeminiModel,
  resolveUsageTokens,
  streamGeminiChat,
} from "../gemini";

describe("Gemini Configuration — Modelo e Variáveis de Ambiente", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("deve usar gemini-3.5-flash como fallback padrão quando GEMINI_MODEL não estiver definido", () => {
    delete process.env.GEMINI_MODEL;
    expect(DEFAULT_GEMINI_MODEL).toBe("gemini-3.5-flash");
    expect(getGeminiModel()).toBe("gemini-3.5-flash");
  });

  it("deve respeitar a variável de ambiente GEMINI_MODEL quando configurada", () => {
    process.env.GEMINI_MODEL = "gemini-3.5-pro";
    expect(getGeminiModel()).toBe("gemini-3.5-pro");
  });

  it("deve resolver getGeminiApiKey dinamicamente a partir do ambiente", () => {
    process.env.GEMINI_API_KEY = "test-dynamic-key";
    expect(getGeminiApiKey()).toBe("test-dynamic-key");
  });
});

describe("Gemini Tokens — Resolução e Hierarquia de Autoridade (resolveUsageTokens)", () => {
  it("Caso A: quando totalTokenCount estiver presente, deve ser a autoridade canônica (150)", () => {
    const result = resolveUsageTokens({
      promptTokenCount: 100,
      candidatesTokenCount: 40,
      thoughtsTokenCount: 10,
      totalTokenCount: 150,
    });
    expect(result).toBe(150);
  });

  it("Caso B: quando totalTokenCount estiver ausente, deve somar prompt + candidate + thoughts (100 + 40 + 10 = 150)", () => {
    const result = resolveUsageTokens({
      promptTokenCount: 100,
      candidatesTokenCount: 40,
      thoughtsTokenCount: 10,
    });
    expect(result).toBe(150);
  });

  it("Caso C: quando houver somente prompt + candidate, deve somar os componentes disponíveis (100 + 40 = 140)", () => {
    const result = resolveUsageTokens({
      promptTokenCount: 100,
      candidatesTokenCount: 40,
    });
    expect(result).toBe(140);
  });

  it("Fallback: quando usageMetadata for nulo/indefinido, deve usar a estimativa conservadora isolada", () => {
    expect(resolveUsageTokens(undefined, 85)).toBe(85);
    expect(resolveUsageTokens(undefined)).toBe(0);
    expect(resolveUsageTokens({})).toBe(0);
  });
});

describe("Gemini Stream — Streaming, Tokens e Não-Duplicação de Histórico (Mock Fetch)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, GEMINI_API_KEY: "test-api-key" };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("deve enviar o histórico prévio + mensagem atual sem duplicar o turno atual no payload", async () => {
    let capturedBody: any = null;

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async (_url: string, init: any) => {
        capturedBody = JSON.parse(init.body);

        const sseData = `data: {"candidates":[{"content":{"parts":[{"text":"Resposta"}]}}]}\n\n`;
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(sseData));
            controller.close();
          },
        });

        return {
          ok: true,
          status: 200,
          body: stream,
        };
      })
    );

    const history = [
      { sender: "user" as const, content: "Mensagem anterior do aluno" },
      { sender: "assistant" as const, content: "Resposta anterior do tutor" },
    ];
    const newMessage = "Pergunta atual do aluno";

    const responseStream = await streamGeminiChat("system instruction", history, newMessage);

    // Consome o stream retornado
    const reader = responseStream.getReader();
    while (true) {
      const { done } = await reader.read();
      if (done) break;
    }

    expect(capturedBody).not.toBeNull();
    // history tem 2 turnos + 1 novo turno = 3 contents
    expect(capturedBody.contents).toHaveLength(3);
    expect(capturedBody.contents[0]).toEqual({ role: "user", parts: [{ text: "Mensagem anterior do aluno" }] });
    expect(capturedBody.contents[1]).toEqual({ role: "model", parts: [{ text: "Resposta anterior do tutor" }] });
    expect(capturedBody.contents[2]).toEqual({ role: "user", parts: [{ text: "Pergunta atual do aluno" }] });
  });

  it("deve transmitir chunks em ordem, acumular texto completo e capturar usageMetadata no callback onComplete", async () => {
    const sseChunk1 = `data: {"candidates":[{"content":{"parts":[{"text":"Olá "}]}}]}\n\n`;
    const sseChunk2 = `data: {"candidates":[{"content":{"parts":[{"text":"aluno!"}]}}],"usageMetadata":{"promptTokenCount":12,"candidatesTokenCount":8,"totalTokenCount":20}}\n\n`;

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        body: new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(sseChunk1));
            controller.enqueue(new TextEncoder().encode(sseChunk2));
            controller.close();
          },
        }),
      })
    );

    let completedResult: any = null;
    let onCompleteCallCount = 0;

    const stream = await streamGeminiChat("system", [], "Olá", {
      onComplete: async (result) => {
        onCompleteCallCount++;
        completedResult = result;
      },
    });

    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let clientReceived = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      clientReceived += decoder.decode(value);
    }

    expect(clientReceived).toContain('{"text":"Olá "}');
    expect(clientReceived).toContain('{"text":"aluno!"}');
    expect(clientReceived).toContain("[DONE]");

    expect(onCompleteCallCount).toBe(1);
    expect(completedResult).toEqual({
      fullText: "Olá aluno!",
      usageMetadata: {
        promptTokenCount: 12,
        candidatesTokenCount: 8,
        totalTokenCount: 20,
      },
    });
  });

  it("em caso de quebra no stream do provedor: NÃO deve chamar onComplete com resposta parcial", async () => {
    const sseChunk1 = `data: {"candidates":[{"content":{"parts":[{"text":"Texto parcial..."}]}}]}\n\n`;

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        body: new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(sseChunk1));
            controller.error(new Error("Conexão interrompida"));
          },
        }),
      })
    );

    let onCompleteCalled = false;

    const stream = await streamGeminiChat("system", [], "Pergunta", {
      onComplete: async () => {
        onCompleteCalled = true;
      },
    });

    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let clientReceived = "";

    while (true) {
      try {
        const { done, value } = await reader.read();
        if (done) break;
        clientReceived += decoder.decode(value);
      } catch {
        break;
      }
    }

    expect(onCompleteCalled).toBe(false);
    expect(clientReceived).toContain("AI_STREAM_INCOMPLETE");
    expect(clientReceived).not.toContain("[DONE]");
  });

  it("quando o provedor retornar status HTTP de erro: deve lançar AI_PROVIDER_ERROR", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
      })
    );

    await expect(streamGeminiChat("system", [], "Mensagem")).rejects.toThrow("AI_PROVIDER_ERROR:503");
  });
});
