import { EssayScores, EssayFeedbackDetailed } from "@/types";
import { MILITARY_ESSAY_EXAMINER_PROMPT } from "./ai-prompts";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}

export function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY?.trim() || "";
}

export interface GeminiUsageMetadata {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  thoughtsTokenCount?: number;
  totalTokenCount?: number;
}

/**
 * Função pura para resolver a contagem total de tokens consumidos pela chamada à IA.
 * Hierarquia de autoridade:
 * 1. totalTokenCount retornado pelo provedor (inclui prompt + response + thoughts).
 * 2. Se totalTokenCount estiver ausente, soma os componentes parciais disponíveis (prompt, candidates, thoughts).
 * 3. Se nenhum metadata for fornecido, aplica fallback de estimativa conservadora (claramente documentado).
 */
export function resolveUsageTokens(
  usageMetadata?: GeminiUsageMetadata,
  estimatedFallback = 0
): number {
  if (usageMetadata) {
    if (
      typeof usageMetadata.totalTokenCount === "number" &&
      usageMetadata.totalTokenCount > 0
    ) {
      return usageMetadata.totalTokenCount;
    }

    const prompt =
      typeof usageMetadata.promptTokenCount === "number"
        ? usageMetadata.promptTokenCount
        : 0;
    const candidates =
      typeof usageMetadata.candidatesTokenCount === "number"
        ? usageMetadata.candidatesTokenCount
        : 0;
    const thoughts =
      typeof usageMetadata.thoughtsTokenCount === "number"
        ? usageMetadata.thoughtsTokenCount
        : 0;

    const sum = prompt + candidates + thoughts;
    if (sum > 0) {
      return sum;
    }
  }

  return estimatedFallback > 0 ? estimatedFallback : 0;
}

export interface StreamGeminiChatOptions {
  onComplete?: (result: {
    fullText: string;
    usageMetadata?: GeminiUsageMetadata;
  }) => Promise<void> | void;
}

interface ChatMessageInput {
  role: "user" | "model";
  parts: { text: string }[];
}

/** Real Gemini streaming. Production failures are surfaced, never simulated. */
export async function streamGeminiChat(
  systemInstruction: string,
  history: { sender: "user" | "assistant"; content: string }[],
  newMessage: string,
  options?: StreamGeminiChatOptions
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new Error("AI_PROVIDER_NOT_CONFIGURED");

  const contents: ChatMessageInput[] = history.map((msg) => ({
    role: msg.sender === "user" ? "user" : "model",
    parts: [{ text: msg.content }],
  }));
  contents.push({ role: "user", parts: [{ text: newMessage }] });

  const model = getGeminiModel();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: { temperature: 0.6, maxOutputTokens: 1500 },
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`AI_PROVIDER_ERROR:${response.status}`);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = response.body.getReader();

  return new ReadableStream({
    async start(controller) {
      let buffer = "";
      let fullText = "";
      let latestUsageMetadata: GeminiUsageMetadata | undefined;
      let completed = false;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const jsonStr = line.slice(6).trim();
            if (!jsonStr) continue;
            const parsed = JSON.parse(jsonStr);
            const textChunk = parsed.candidates?.[0]?.content?.parts?.[0]?.text || "";
            if (textChunk) {
              fullText += textChunk;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: textChunk })}\n\n`));
            }
            if (parsed.usageMetadata) {
              latestUsageMetadata = {
                promptTokenCount: parsed.usageMetadata.promptTokenCount,
                candidatesTokenCount: parsed.usageMetadata.candidatesTokenCount,
                thoughtsTokenCount: parsed.usageMetadata.thoughtsTokenCount,
                totalTokenCount: parsed.usageMetadata.totalTokenCount,
              };
            }
          }
        }
        completed = true;
        if (options?.onComplete) {
          await options.onComplete({
            fullText,
            usageMetadata: latestUsageMetadata,
          });
        }
      } catch (error) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: "AI_STREAM_ERROR" })}\n\n`));
      } finally {
        controller.enqueue(encoder.encode(`data: ${completed ? "[DONE]" : JSON.stringify({ error: "AI_STREAM_INCOMPLETE" })}\n\n`));
        controller.close();
      }
    },
  });
}

function assertScore(value: unknown, name: string): number {
  const score = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(score) || score < 0 || score > 2) throw new Error(`INVALID_ESSAY_SCORE:${name}`);
  return Number(score.toFixed(2));
}

function validateEssayEvaluation(parsed: any): {
  scores: EssayScores;
  finalScore: number;
  feedbackDetailed: EssayFeedbackDetailed;
} {
  const scores = {
    c1: assertScore(parsed?.scores?.c1, "c1"),
    c2: assertScore(parsed?.scores?.c2, "c2"),
    c3: assertScore(parsed?.scores?.c3, "c3"),
    c4: assertScore(parsed?.scores?.c4, "c4"),
    c5: assertScore(parsed?.scores?.c5, "c5"),
  };
  if (typeof parsed?.summary !== "string") throw new Error("INVALID_ESSAY_FEEDBACK");
  if (!Array.isArray(parsed?.strengths) || !Array.isArray(parsed?.weaknesses)) throw new Error("INVALID_ESSAY_FEEDBACK");
  if (!Array.isArray(parsed?.paragraph_analysis) || !Array.isArray(parsed?.rewrite_suggestions)) throw new Error("INVALID_ESSAY_FEEDBACK");

  const finalScore = Number((scores.c1 + scores.c2 + scores.c3 + scores.c4 + scores.c5).toFixed(2));
  if (finalScore < 0 || finalScore > 10) throw new Error("INVALID_ESSAY_TOTAL");

  return { scores, finalScore, feedbackDetailed: parsed };
}

/** Structured essay evaluation. No synthetic/fake evaluation is accepted. */
export async function evaluateEssayWithGemini(
  themeTitle: string,
  targetExam: string,
  essayContent: string,
  lineCount: number
): Promise<{ scores: EssayScores; finalScore: number; feedbackDetailed: EssayFeedbackDetailed }> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new Error("AI_PROVIDER_NOT_CONFIGURED");

  const prompt = `TEMA DA REDAÇÃO: "${themeTitle}"\nCONCURSO ALVO: ${targetExam}\nNÚMERO DE LINHAS: ${lineCount} linhas\n\nTEXTO DA REDAÇÃO ENVIADA PELO ALUNO:\n"""\n${essayContent}\n"""\n\nAvalie este texto nas 5 competências definidas pelo sistema e devolva estritamente o JSON requisitado.`;
  const model = getGeminiModel();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: MILITARY_ESSAY_EXAMINER_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
    }),
  });

  if (!response.ok) throw new Error(`AI_PROVIDER_ERROR:${response.status}`);
  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error("AI_EMPTY_OUTPUT");

  let parsed: unknown;
  try { parsed = JSON.parse(rawText); } catch { throw new Error("AI_INVALID_JSON"); }
  return validateEssayEvaluation(parsed);
}
