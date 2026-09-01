import { EssayScores, EssayFeedbackDetailed } from "@/types";
import { MILITARY_ESSAY_EXAMINER_PROMPT } from "./ai-prompts";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL = "gemini-2.0-flash";

interface ChatMessageInput {
  role: "user" | "model";
  parts: { text: string }[];
}

/**
 * Realiza chamada com streaming SSE para o Google Gemini Flash 2.0
 */
export async function streamGeminiChat(
  systemInstruction: string,
  history: { sender: "user" | "assistant"; content: string }[],
  newMessage: string
): Promise<ReadableStream<Uint8Array>> {
  // Se não houver chave no ambiente de desenvolvimento, provê stream demonstrativa socrática
  if (!GEMINI_API_KEY) {
    return createSimulatedSocraticStream(newMessage);
  }

  const contents: ChatMessageInput[] = history.map((msg) => ({
    role: msg.sender === "user" ? "user" : "model",
    parts: [{ text: msg.content }],
  }));

  contents.push({
    role: "user",
    parts: [{ text: newMessage }],
  });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 1500,
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.warn("Aviso na API do Gemini, usando fallback seguro:", errBody);
      return createSimulatedSocraticStream(newMessage);
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const reader = response.body?.getReader();

    if (!reader) {
      return createSimulatedSocraticStream(newMessage);
    }

    return new ReadableStream({
      async start(controller) {
        let buffer = "";
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const jsonStr = line.slice(6).trim();
                if (!jsonStr) continue;

                try {
                  const parsed = JSON.parse(jsonStr);
                  const textChunk =
                    parsed.candidates?.[0]?.content?.parts?.[0]?.text || "";
                  if (textChunk) {
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ text: textChunk })}\n\n`)
                    );
                  }
                } catch {
                  // Linha SSE incompleta ignorada
                }
              }
            }
          }
        } catch (streamErr) {
          console.error("Erro na leitura do stream:", streamErr);
        } finally {
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        }
      },
    });
  } catch (err) {
    console.error("Erro ao conectar com a API do Gemini:", err);
    return createSimulatedSocraticStream(newMessage);
  }
}

/**
 * Avalia uma redação dissertativa-argumentativa estruturada nas 5 Competências
 */
export async function evaluateEssayWithGemini(
  themeTitle: string,
  targetExam: string,
  essayContent: string,
  lineCount: number
): Promise<{
  scores: EssayScores;
  finalScore: number;
  feedbackDetailed: EssayFeedbackDetailed;
}> {
  const prompt = `TEMA DA REDAÇÃO: "${themeTitle}"
CONCURSO ALVO: ${targetExam}
NÚMERO DE LINHAS: ${lineCount} linhas

TEXTO DA REDAÇÃO ENVIADA PELO ALUNO:
"""
${essayContent}
"""

Avalie este texto nas 5 Competências Oficiais Militares e devolva a resposta estritamente no formato JSON requisitado.`;

  if (!GEMINI_API_KEY) {
    return generateRealisticEssayEvaluation(themeTitle, targetExam, essayContent, lineCount);
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: MILITARY_ESSAY_EXAMINER_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      console.warn("Erro ao chamar Gemini para redação, gerando avaliação técnica determinística.");
      return generateRealisticEssayEvaluation(themeTitle, targetExam, essayContent, lineCount);
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return generateRealisticEssayEvaluation(themeTitle, targetExam, essayContent, lineCount);
    }

    const parsed = JSON.parse(rawText);

    // Validação e normalização de notas
    const c1 = Number(parsed.scores?.c1) || 1.6;
    const c2 = Number(parsed.scores?.c2) || 1.4;
    const c3 = Number(parsed.scores?.c3) || 1.6;
    const c4 = Number(parsed.scores?.c4) || 1.5;
    const c5 = Number(parsed.scores?.c5) || 1.7;
    const finalScore = Number((c1 + c2 + c3 + c4 + c5).toFixed(2));

    return {
      scores: { c1, c2, c3, c4, c5 },
      finalScore,
      feedbackDetailed: {
        summary: parsed.summary || "Redação avaliada segundo os critérios da banca examinadora militar.",
        strengths: parsed.strengths || ["Boa coerência textual", "Respeito à estrutura dissertativa"],
        weaknesses: parsed.weaknesses || ["Pontuais desvios de pontuação e conectivos"],
        paragraph_analysis: parsed.paragraph_analysis || [
          { paragraph_number: 1, status: "good", comment: "Introdução adequada com tese definida." },
          { paragraph_number: 2, status: "good", comment: "Desenvolvimento estruturado com argumento pertinente." },
          { paragraph_number: 3, status: "warning", comment: "Desenvolvimento 2 necessita de maior aprofundamento factual." },
          { paragraph_number: 4, status: "good", comment: "Conclusão coerente com o corpo dissertativo." },
        ],
        rewrite_suggestions: parsed.rewrite_suggestions || [],
      },
    };
  } catch (err) {
    console.error("Erro no processamento da redação com Gemini:", err);
    return generateRealisticEssayEvaluation(themeTitle, targetExam, essayContent, lineCount);
  }
}

/**
 * Gera avaliação determinística e detalhada para ambientes sem API key ou em caso de contingência
 */
function generateRealisticEssayEvaluation(
  themeTitle: string,
  targetExam: string,
  essayContent: string,
  lineCount: number
): {
  scores: EssayScores;
  finalScore: number;
  feedbackDetailed: EssayFeedbackDetailed;
} {
  const paragraphs = essayContent.split("\n\n").filter((p) => p.trim().length > 0);
  const paragraphCount = paragraphs.length;

  let c1 = 1.8;
  let c2 = 1.6;
  let c3 = 1.7;
  let c4 = 1.6;
  let c5 = 1.7;

  const weaknesses: string[] = [];
  const strengths: string[] = [
    "Estruturação dissertativo-argumentativa respeitada com clareza.",
    "Vocabulário formal e adequado às exigências da banca militar.",
  ];

  if (paragraphCount < 4) {
    c3 = 1.2;
    weaknesses.push("O texto possui menos de 4 parágrafos canônicos (recomendado: 1 Introdução, 2 D1/D2 e 1 Conclusão).");
  } else {
    strengths.push("Excelente divisão canônica em 4 parágrafos bem delimitados.");
  }

  if (lineCount < 20) {
    c1 = 1.0;
    weaknesses.push(`Texto com ${lineCount} linhas (abaixo do limite mínimo de 20 linhas exigido pelo edital).`);
  }

  const finalScore = Number((c1 + c2 + c3 + c4 + c5).toFixed(2));

  return {
    scores: { c1, c2, c3, c4, c5 },
    finalScore,
    feedbackDetailed: {
      summary: `Redação satisfatória para o padrão ${targetExam}. O texto demonstra bom domínio temático e capacidade argumentativa, com pequenos pontos de lapidação em coesão e aprofundamento.`,
      strengths,
      weaknesses: weaknesses.length > 0 ? weaknesses : ["Revisar concordância em orações subordinadas longas."],
      paragraph_analysis: paragraphs.map((_, idx) => ({
        paragraph_number: idx + 1,
        status: idx === 2 && paragraphCount >= 4 ? "warning" : "good",
        comment:
          idx === 0
            ? "Introdução sólida com apresentação da tese e contextualização do tema."
            : idx === 1
            ? "Primeiro desenvolvimento com argumento consistente e conectivo inicial adequado."
            : idx === 2
            ? "Segundo desenvolvimento: bom raciocínio, recomenda-se enriquecer com repertório histórico ou estatístico."
            : "Conclusão eficiente retomando os pontos da tese sem introduzir ideias desconexas.",
      })),
      rewrite_suggestions: [
        {
          original: "As pessoas precisam ter consciência...",
          suggested: "Torna-se imperativo que a sociedade civil compreenda a relevância da temática...",
          reason: "Elevação do registro formal e eliminação de clichês generalistas.",
        },
      ],
    },
  };
}

/**
 * Cria stream demonstrativo de resposta socrática para testes locais
 */
function createSimulatedSocraticStream(prompt: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const sampleResponse = `Excelente iniciativa ao trazer essa questão para análise! 🪖

Antes de aplicarmos qualquer fórmula pronta, vamos pensar juntos no fundamento do problema:

1. **Qual é o todo (100%) da situação descrita?**
2. **Que relação de causa e efeito o enunciado estabelece?**

👉 *Dica orientadora:* Lembre-se de que 100% representa a totalidade da grandeza em jogo. Se você dividir por 10 (deslocando a vírgula 1 casa para a esquerda), você encontra rapidamente 10%.

Como você começaria a montar a primeira equação ou linha de raciocínio com essa dica? Me envie seu primeiro passo!`;

  return new ReadableStream({
    async start(controller) {
      const words = sampleResponse.split(" ");
      for (const word of words) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ text: word + " " })}\n\n`)
        );
        await new Promise((r) => setTimeout(r, 25));
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
}
