import {
  TafResult,
  TafCriterion,
  TafDirection,
  TafTrend,
  TafEvolutionPoint,
  TafMetricType,
  TafUnit,
  TafTest,
  CreateTafResultInput,
} from "@/types/taf";

/**
 * Retorna o resultado cronologicamente mais recente.
 * Não altera nem muta o array original.
 */
export function getLatestResult(results: TafResult[]): TafResult | null {
  if (!results || results.length === 0) return null;

  const sorted = [...results].sort((a, b) => {
    const timeA = new Date(a.recorded_at || a.created_at || 0).getTime();
    const timeB = new Date(b.recorded_at || b.created_at || 0).getTime();
    return timeB - timeA;
  });

  return sorted[0] || null;
}

/**
 * Retorna o melhor resultado conforme a direção da métrica:
 * - 'minimum': maior valor numérico é o melhor (ex: repetições, metros).
 * - 'maximum': menor valor numérico é o melhor (ex: tempo em segundos).
 */
export function getBestResult(
  results: TafResult[],
  direction: TafDirection
): TafResult | null {
  if (!results || results.length === 0) return null;

  return results.reduce<TafResult | null>((best, current) => {
    if (!best) return current;

    if (direction === "minimum") {
      return current.value > best.value ? current : best;
    } else {
      return current.value < best.value ? current : best;
    }
  }, null);
}

/**
 * Deriva o valor da meta oficial a partir do critério canônico.
 * - Para direction 'minimum': minimum_value
 * - Para direction 'maximum': maximum_value
 */
export function getTargetValue(criterion: TafCriterion | null): number | null {
  if (!criterion) return null;

  if (criterion.direction === "minimum") {
    return criterion.minimum_value ?? null;
  } else {
    return criterion.maximum_value ?? null;
  }
}

/**
 * Calcula a distância restante até o critério oficial.
 * - Para minimum: max(target - best, 0)
 * - Para maximum: max(best - target, 0)
 * - Se a meta foi atingida ou superada: gap = 0.
 * - Se não há critério ou não há resultados: gap = null.
 */
export function getGap(
  bestResult: TafResult | null,
  criterion: TafCriterion | null
): number | null {
  if (!criterion || bestResult === null) return null;

  const target = getTargetValue(criterion);
  if (target === null || target === undefined) return null;

  if (criterion.direction === "minimum") {
    const diff = target - bestResult.value;
    return Math.max(0, Number(diff.toFixed(2)));
  } else {
    const diff = bestResult.value - target;
    return Math.max(0, Number(diff.toFixed(2)));
  }
}

/**
 * Determina se o critério oficial foi atingido com base no melhor resultado.
 * Retorna null se não houver critério ou resultado.
 */
export function isCriterionMet(
  bestResult: TafResult | null,
  criterion: TafCriterion | null
): boolean | null {
  if (!bestResult || !criterion) return null;

  const target = getTargetValue(criterion);
  if (target === null || target === undefined) return null;

  if (criterion.direction === "minimum") {
    return bestResult.value >= target;
  } else {
    return bestResult.value <= target;
  }
}

/**
 * Calcula a melhora entre o primeiro resultado e o último resultado registrado.
 * - Valor positivo indica evolução.
 * - Valor negativo indica regressão.
 * - null se houver menos de 2 resultados.
 */
export function getImprovement(
  firstResult: TafResult | null,
  latestResult: TafResult | null,
  direction: TafDirection
): number | null {
  if (!firstResult || !latestResult || firstResult.id === latestResult.id) {
    return null;
  }

  if (direction === "minimum") {
    return Number((latestResult.value - firstResult.value).toFixed(2));
  } else {
    // Para tempo (maximum): tempo menor é melhor, logo first - latest positivo é melhora
    return Number((firstResult.value - latestResult.value).toFixed(2));
  }
}

/**
 * Calcula a tendência entre o resultado penúltimo e o último registrado.
 * Com menos de dois resultados: 'unavailable'.
 */
export function getTrend(
  previousResult: TafResult | null,
  latestResult: TafResult | null,
  direction: TafDirection
): TafTrend {
  if (!previousResult || !latestResult || previousResult.id === latestResult.id) {
    return "unavailable";
  }

  if (direction === "minimum") {
    if (latestResult.value > previousResult.value) return "improving";
    if (latestResult.value < previousResult.value) return "declining";
    return "stable";
  } else {
    if (latestResult.value < previousResult.value) return "improving";
    if (latestResult.value > previousResult.value) return "declining";
    return "stable";
  }
}

/**
 * Converte tempo formatado (ex: "12:30", "08:15", "8.5") em segundos numéricos.
 */
export function parseTimeToSeconds(input: string | number): number {
  if (typeof input === "number") {
    return Number.isFinite(input) && input >= 0 ? input : 0;
  }

  const str = input.trim();
  if (str.includes(":")) {
    const parts = str.split(":");
    if (parts.length === 2) {
      const minutes = parseInt(parts[0], 10) || 0;
      const seconds = parseFloat(parts[1]) || 0;
      return minutes * 60 + seconds;
    }
  }

  const parsed = parseFloat(str);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

/**
 * Converte segundos em formato legível de tempo (ex: "12:30", "08:15" ou "8.50s").
 */
export function formatSecondsToTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";

  if (seconds < 60) {
    return seconds % 1 === 0 ? `${seconds}s` : `${seconds.toFixed(2)}s`;
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Formata um valor numérico de acordo com a unidade da métrica.
 */
export function formatMetricValue(
  value: number | null | undefined,
  metricType: TafMetricType,
  unit: TafUnit
): string {
  if (value === null || value === undefined) return "—";

  switch (unit) {
    case "repetitions":
      return `${value} reps`;
    case "meters":
      return `${value.toLocaleString("pt-BR")} m`;
    case "seconds":
      return formatSecondsToTime(value);
    default:
      return `${value}`;
  }
}

/**
 * Converte e ordena a série histórica para apresentação cronológica (gráfico e histórico).
 */
export function getEvolutionSeries(
  results: TafResult[],
  targetValue?: number | null
): TafEvolutionPoint[] {
  if (!results || results.length === 0) return [];

  // Ordena do mais antigo ao mais recente
  const sorted = [...results].sort((a, b) => {
    const timeA = new Date(a.recorded_at || a.created_at || 0).getTime();
    const timeB = new Date(b.recorded_at || b.created_at || 0).getTime();
    return timeA - timeB;
  });

  return sorted.map((res) => {
    const d = new Date(res.recorded_at || res.created_at || Date.now());
    const day = d.getDate().toString().padStart(2, "0");
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const formattedDate = `${day}/${month}`;

    return {
      date: formattedDate,
      rawDate: res.recorded_at,
      timestamp: d.getTime(),
      value: res.value,
      formattedValue: `${res.value}`,
      attemptNumber: res.attempt_number,
      source: res.source,
      notes: res.notes,
      targetValue: targetValue ?? undefined,
    };
  });
}

/**
 * Validação rigorosa dos limites e regras de entrada para registro manual de TAF.
 */
export function validateTafResultInput(
  input: CreateTafResultInput,
  test: TafTest
): { valid: boolean; error?: string } {
  if (!input.tafTestId || input.tafTestId !== test.id) {
    return { valid: false, error: "Teste físico inválido ou não selecionado." };
  }

  if (typeof input.value !== "number" || !Number.isFinite(input.value) || input.value < 0) {
    return { valid: false, error: "O valor do resultado deve ser um número maior ou igual a zero." };
  }

  const attemptNumber = input.attemptNumber ?? 1;
  if (!Number.isInteger(attemptNumber) || attemptNumber < 1) {
    return { valid: false, error: "O número da tentativa deve ser no mínimo 1." };
  }

  if (attemptNumber > test.attempts_allowed) {
    return {
      valid: false,
      error: `Este teste permite no máximo ${test.attempts_allowed} tentativa(s).`,
    };
  }

  if (input.recordedAt) {
    const parsedDate = new Date(input.recordedAt);
    if (isNaN(parsedDate.getTime())) {
      return { valid: false, error: "Data da atividade física inválida." };
    }
  }

  return { valid: true };
}
