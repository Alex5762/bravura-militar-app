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

export function getLatestResult(results: TafResult[]): TafResult | null {
  if (!results || results.length === 0) return null;
  const sorted = [...results].sort((a, b) => new Date(b.recorded_at || b.created_at || 0).getTime() - new Date(a.recorded_at || a.created_at || 0).getTime());
  return sorted[0] || null;
}

export function getBestResult(results: TafResult[], direction: TafDirection): TafResult | null {
  if (!results || results.length === 0) return null;
  return results.reduce<TafResult | null>((best, current) => {
    if (!best) return current;
    return direction === "minimum"
      ? (current.value > best.value ? current : best)
      : (current.value < best.value ? current : best);
  }, null);
}

export function getTargetValue(criterion: TafCriterion | null): number | null {
  if (!criterion) return null;
  return criterion.direction === "minimum" ? criterion.minimum_value ?? null : criterion.maximum_value ?? null;
}

export function getGap(bestResult: TafResult | null, criterion: TafCriterion | null): number | null {
  if (!criterion || bestResult === null) return null;
  const target = getTargetValue(criterion);
  if (target === null) return null;
  const diff = criterion.direction === "minimum" ? target - bestResult.value : bestResult.value - target;
  return Math.max(0, Number(diff.toFixed(2)));
}

export function isCriterionMet(bestResult: TafResult | null, criterion: TafCriterion | null): boolean | null {
  if (!bestResult || !criterion) return null;
  const target = getTargetValue(criterion);
  if (target === null) return null;
  return criterion.direction === "minimum" ? bestResult.value >= target : bestResult.value <= target;
}

export function getImprovement(firstResult: TafResult | null, latestResult: TafResult | null, direction: TafDirection): number | null {
  if (!firstResult || !latestResult || firstResult.id === latestResult.id) return null;
  return direction === "minimum"
    ? Number((latestResult.value - firstResult.value).toFixed(2))
    : Number((firstResult.value - latestResult.value).toFixed(2));
}

export function getTrend(previousResult: TafResult | null, latestResult: TafResult | null, direction: TafDirection): TafTrend {
  if (!previousResult || !latestResult || previousResult.id === latestResult.id) return "unavailable";
  if (direction === "minimum") {
    if (latestResult.value > previousResult.value) return "improving";
    if (latestResult.value < previousResult.value) return "declining";
  } else {
    if (latestResult.value < previousResult.value) return "improving";
    if (latestResult.value > previousResult.value) return "declining";
  }
  return "stable";
}

/** Converte um tempo estritamente como M:SS ou MM:SS; segundos podem ser informados numericamente. */
export function parseTimeToSeconds(input: string | number): number {
  if (typeof input === "number") return Number.isFinite(input) && input >= 0 ? input : 0;

  const str = input.trim();
  if (str.includes(":")) {
    const parts = str.split(":");
    if (parts.length !== 2 || !/^\d+$/.test(parts[0]) || !/^\d{1,2}(?:\.\d+)?$/.test(parts[1])) return 0;
    const minutes = Number(parts[0]);
    const seconds = Number(parts[1]);
    if (!Number.isFinite(minutes) || !Number.isFinite(seconds) || seconds >= 60) return 0;
    return minutes * 60 + seconds;
  }

  const parsed = Number(str);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function formatSecondsToTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  if (seconds < 60) return seconds % 1 === 0 ? `${seconds}s` : `${seconds.toFixed(2)}s`;
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function formatMetricValue(value: number | null | undefined, metricType: TafMetricType, unit: TafUnit): string {
  if (value === null || value === undefined) return "—";
  switch (unit) {
    case "repetitions": return `${value} reps`;
    case "meters": return `${value.toLocaleString("pt-BR")} m`;
    case "seconds": return formatSecondsToTime(value);
    default: return `${value}`;
  }
}

export function getEvolutionSeries(results: TafResult[], targetValue?: number | null): TafEvolutionPoint[] {
  if (!results || results.length === 0) return [];
  const sorted = [...results].sort((a, b) => new Date(a.recorded_at || a.created_at || 0).getTime() - new Date(b.recorded_at || b.created_at || 0).getTime());
  return sorted.map((res) => {
    const d = new Date(res.recorded_at || res.created_at || Date.now());
    return {
      date: `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}`,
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

export function validateTafResultInput(input: CreateTafResultInput, test: TafTest): { valid: boolean; error?: string } {
  if (!input.tafTestId || input.tafTestId !== test.id) return { valid: false, error: "Teste físico inválido ou não selecionado." };
  if (typeof input.value !== "number" || !Number.isFinite(input.value) || input.value < 0) return { valid: false, error: "O valor do resultado deve ser um número maior ou igual a zero." };
  const attemptNumber = input.attemptNumber ?? 1;
  if (!Number.isInteger(attemptNumber) || attemptNumber < 1) return { valid: false, error: "O número da tentativa deve ser no mínimo 1." };
  if (attemptNumber > test.attempts_allowed) return { valid: false, error: `Este teste permite no máximo ${test.attempts_allowed} tentativa(s).` };
  if (input.recordedAt && Number.isNaN(new Date(input.recordedAt).getTime())) return { valid: false, error: "Data da atividade física inválida." };
  return { valid: true };
}
