import { FlashcardDeck, Flashcard, UserFlashcardProgress } from "@/types";

export interface SrsResult {
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: string;
}

/**
 * Algoritmo Spaced Repetition (SRS / SM-2 Simplificado)
 * @param currentProgress Progresso anterior do cartão (ou null se for primeiro contato)
 * @param rating Nível de retenção: 'easy' (Fácil) | 'medium' (Médio) | 'hard' (Difícil)
 */
export function calculateNextSrsReview(
  currentProgress: UserFlashcardProgress | null | undefined,
  rating: "easy" | "medium" | "hard"
): SrsResult {
  let interval = currentProgress?.interval_days || 1;
  let easeFactor = currentProgress?.ease_factor || 2.5;
  let repetitions = currentProgress?.repetitions || 0;

  if (rating === "hard") {
    // Difícil: reinicia repetições e reduz fator de facilidade
    repetitions = 0;
    interval = 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else if (rating === "medium") {
    // Médio: avança gradualmente
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 3;
    } else {
      interval = Math.round(interval * 1.5);
    }
    repetitions += 1;
  } else if (rating === "easy") {
    // Fácil: avança com multiplicador completo de facilidade
    if (repetitions === 0) {
      interval = 4;
    } else if (repetitions === 1) {
      interval = 7;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
    easeFactor = Math.min(3.0, easeFactor + 0.15);
  }

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);

  return {
    intervalDays: interval,
    easeFactor: Number(easeFactor.toFixed(2)),
    repetitions,
    nextReviewAt: nextDate.toISOString(),
  };
}

export const INITIAL_FLASHCARD_DECKS: (FlashcardDeck & { cards: Flashcard[] })[] = [
  {
    id: "55555555-5555-5555-5555-555555555501",
    title: "Fórmulas Imbatíveis de Matemática — ESA & EsPCEx",
    slug: "formulas-matematica-militar",
    description: "Áreas de figuras planas, volumes de sólidos, geometria analítica e logaritmos.",
    target_exam: "ESA",
    subject: "matematica",
    total_cards: 4,
    cards: [
      {
        id: "66666666-6666-6666-6666-666666666601",
        deck_id: "55555555-5555-5555-5555-555555555501",
        front_text: "Qual é a fórmula da área de um Triângulo Equilátero de lado L?",
        back_text: "A = (L² * √3) / 4",
        explanation: "Dica: Lembre-se que a altura h = (L * √3) / 2 e a área é (base * h) / 2.",
        sort_order: 1,
      },
      {
        id: "66666666-6666-6666-6666-666666666602",
        deck_id: "55555555-5555-5555-5555-555555555501",
        front_text: "Qual é a fórmula do Volume de uma Esfera de raio R?",
        back_text: "V = (4/3) * π * R³",
        explanation: "A área da superfície esférica é 4 * π * R².",
        sort_order: 2,
      },
      {
        id: "66666666-6666-6666-6666-666666666603",
        deck_id: "55555555-5555-5555-5555-555555555501",
        front_text: "Como calcular as coordenadas do vértice de uma parábola (Xv e Yv)?",
        back_text: "Xv = -b / (2a)\nYv = -Δ / (4a)",
        explanation: "Xv indica o instante ou ponto de máxima/mínima eficiência, enquanto Yv é o valor máximo/mínimo atingido.",
        sort_order: 3,
      },
      {
        id: "66666666-6666-6666-6666-666666666604",
        deck_id: "55555555-5555-5555-5555-555555555501",
        front_text: "Qual é a relação entre a diagonal de um cubo e sua aresta a?",
        back_text: "D = a * √3",
        explanation: "A diagonal da face é d = a * √2 e a diagonal espacial do cubo é D = a * √3.",
        sort_order: 4,
      },
    ],
  },
  {
    id: "55555555-5555-5555-5555-555555555502",
    title: "Regras de Ouro de Crase & Regência — EsPCEx",
    slug: "crase-regencia-espcex",
    description: "Casos proibitivos, casos facultativos e verbos de alta incidência nas provas militares.",
    target_exam: "EsPCEx",
    subject: "portugues",
    total_cards: 3,
    cards: [
      {
        id: "66666666-6666-6666-6666-666666666605",
        deck_id: "55555555-5555-5555-5555-555555555502",
        front_text: "Quais são os 3 casos em que o uso da crase é FACULTATIVO?",
        back_text: "1. Antes de nome próprio feminino;\n2. Antes de pronome possessivo feminino singular (minha, tua, sua);\n3. Depois da preposição \"até\".",
        explanation: "Mnemônico clássico: \"Mulher, Sua, Até\".",
        sort_order: 1,
      },
      {
        id: "66666666-6666-6666-6666-666666666606",
        deck_id: "55555555-5555-5555-5555-555555555502",
        front_text: "Ocorre crase antes de palavras masculinas ou verbos?",
        back_text: "NÃO. Regra proibitiva absoluta.",
        explanation: "Exceção: se estiver subentendida a expressão \"à moda de\" (ex: bife à milanesa).",
        sort_order: 2,
      },
      {
        id: "66666666-6666-6666-6666-666666666607",
        deck_id: "55555555-5555-5555-5555-555555555502",
        front_text: "Qual é a regência dos verbos ASPIRAR e VISAR no sentido de \"almejar\"?",
        back_text: "São Transitivos Indiretos e regem a preposição \"A\".",
        explanation: "Ex: \"O cadete aspira À carreira de oficial\". Exige crase diante de substantivo feminino determinado.",
        sort_order: 3,
      },
    ],
  },
  {
    id: "55555555-5555-5555-5555-555555555503",
    title: "Artigo 5º da CF/88 Mastigado — PM & Bombeiros",
    slug: "artigo-5-cf-pm",
    description: "Inviolabilidade de domicílio, remédios constitucionais e prisão em flagrante.",
    target_exam: "PM",
    subject: "direito",
    total_cards: 3,
    cards: [
      {
        id: "66666666-6666-6666-6666-666666666608",
        deck_id: "55555555-5555-5555-5555-555555555503",
        front_text: "Quando o mandado judicial autoriza a entrada domiciliar sem consentimento?",
        back_text: "APENAS durante o DIA.",
        explanation: "À noite, a entrada sem consentimento só é autorizada em flagrante delito, desastre ou socorro.",
        sort_order: 1,
      },
      {
        id: "66666666-6666-6666-6666-666666666609",
        deck_id: "55555555-5555-5555-5555-555555555503",
        front_text: "Qual remédio constitucional protege a liberdade de locomoção?",
        back_text: "Habeas Corpus (HC).",
        explanation: "É uma ação gratuita que pode ser impetrada por qualquer pessoa, física ou jurídica.",
        sort_order: 2,
      },
      {
        id: "66666666-6666-6666-6666-666666666610",
        deck_id: "55555555-5555-5555-5555-555555555503",
        front_text: "Qual é o prazo decadencial para impetrar Mandado de Segurança (MS)?",
        back_text: "120 dias a contar da ciência do ato impugnado.",
        explanation: "Artigo 23 da Lei 12.016/2009.",
        sort_order: 3,
      },
    ],
  },
];
