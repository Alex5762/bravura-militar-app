import { describe, expect, it } from "vitest";
import {
  getLatestResult,
  getBestResult,
  getTargetValue,
  getGap,
  isCriterionMet,
  getImprovement,
  getTrend,
  getEvolutionSeries,
  parseTimeToSeconds,
  formatSecondsToTime,
  formatMetricValue,
  validateTafResultInput,
} from "../taf/domain";
import { TafResult, TafCriterion, TafTest, TafResultSource } from "@/types/taf";

const createMockResult = (
  id: string,
  value: number,
  recordedAt: string,
  attemptNumber = 1,
  source: TafResultSource = "manual"
): TafResult => ({
  id,
  user_id: "user-123",
  taf_test_id: "test-abc",
  value,
  attempt_number: attemptNumber,
  source,
  recorded_at: recordedAt,
});

describe("Centro TAF — Domain & Canonical Rules", () => {
  describe("Exemplos Obrigatórios da Especificação", () => {
    it("Calcula corretamente o ciclo de Flexões (meta 40: 5 -> 8 -> 12 -> 10 -> 15)", () => {
      const results: TafResult[] = [
        createMockResult("1", 5, "2026-08-01T10:00:00Z"),
        createMockResult("2", 8, "2026-08-05T10:00:00Z"),
        createMockResult("3", 12, "2026-08-10T10:00:00Z"),
        createMockResult("4", 10, "2026-08-15T10:00:00Z"),
        createMockResult("5", 15, "2026-08-20T10:00:00Z"),
      ];

      const criterion: TafCriterion = {
        id: "c1",
        taf_test_id: "test-abc",
        minimum_value: 40,
        maximum_value: null,
        direction: "minimum",
      };

      const latest = getLatestResult(results);
      const best = getBestResult(results, "minimum");
      const gap = getGap(best, criterion);
      const met = isCriterionMet(best, criterion);

      expect(latest?.value).toBe(15);
      expect(best?.value).toBe(15);
      expect(gap).toBe(25);
      expect(met).toBe(false);
    });

    it("Calcula corretamente o ciclo de Distância (meta 2400m: 1800 -> 2000 -> 1950 -> 2200)", () => {
      const results: TafResult[] = [
        createMockResult("1", 1800, "2026-08-01T10:00:00Z"),
        createMockResult("2", 2000, "2026-08-05T10:00:00Z"),
        createMockResult("3", 1950, "2026-08-10T10:00:00Z"),
        createMockResult("4", 2200, "2026-08-15T10:00:00Z"),
      ];

      const criterion: TafCriterion = {
        id: "c2",
        taf_test_id: "test-abc",
        minimum_value: 2400,
        maximum_value: null,
        direction: "minimum",
      };

      const latest = getLatestResult(results);
      const best = getBestResult(results, "minimum");
      const gap = getGap(best, criterion);
      const met = isCriterionMet(best, criterion);

      expect(latest?.value).toBe(2200);
      expect(best?.value).toBe(2200);
      expect(gap).toBe(200);
      expect(met).toBe(false);
    });

    it("Calcula corretamente o ciclo de Tempo (meta 720s: 840 -> 810 -> 780 -> 795)", () => {
      const results: TafResult[] = [
        createMockResult("1", 840, "2026-08-01T10:00:00Z"),
        createMockResult("2", 810, "2026-08-05T10:00:00Z"),
        createMockResult("3", 780, "2026-08-10T10:00:00Z"),
        createMockResult("4", 795, "2026-08-15T10:00:00Z"),
      ];

      const criterion: TafCriterion = {
        id: "c3",
        taf_test_id: "test-abc",
        minimum_value: null,
        maximum_value: 720,
        direction: "maximum",
      };

      // direction 'maximum': menor tempo é o melhor
      const latest = getLatestResult(results);
      const best = getBestResult(results, "maximum");
      const gap = getGap(best, criterion);
      const met = isCriterionMet(best, criterion);

      expect(latest?.value).toBe(795);
      expect(best?.value).toBe(780);
      expect(gap).toBe(60);
      expect(met).toBe(false);
    });

    it("Zera o gap quando a meta é superada (meta 40, best 45 => gap = 0)", () => {
      const results: TafResult[] = [
        createMockResult("1", 30, "2026-08-01T10:00:00Z"),
        createMockResult("2", 45, "2026-08-05T10:00:00Z"),
      ];

      const criterion: TafCriterion = {
        id: "c4",
        taf_test_id: "test-abc",
        minimum_value: 40,
        maximum_value: null,
        direction: "minimum",
      };

      const best = getBestResult(results, "minimum");
      const gap = getGap(best, criterion);
      const met = isCriterionMet(best, criterion);

      expect(best?.value).toBe(45);
      expect(gap).toBe(0);
      expect(met).toBe(true);
    });

    it("Valida o limite oficial de tentativas (limite 2: tentativa 1 aceita, tentativa 2 aceita, tentativa 3 rejeitada)", () => {
      const test: TafTest = {
        id: "test-abc",
        taf_profile_id: "prof-1",
        name: "Barra Fixa",
        metric_type: "repetitions",
        unit: "repetitions",
        attempts_allowed: 2,
        sort_order: 1,
      };

      const attempt1 = validateTafResultInput({ tafTestId: "test-abc", value: 3, attemptNumber: 1 }, test);
      const attempt2 = validateTafResultInput({ tafTestId: "test-abc", value: 4, attemptNumber: 2 }, test);
      const attempt3 = validateTafResultInput({ tafTestId: "test-abc", value: 5, attemptNumber: 3 }, test);

      expect(attempt1.valid).toBe(true);
      expect(attempt2.valid).toBe(true);
      expect(attempt3.valid).toBe(false);
      expect(attempt3.error).toContain("permite no máximo 2 tentativa(s)");
    });
  });

  describe("Estados de Resultados, Ausência de Critério e Tendências", () => {
    it("Trata ausência de critério e lista vazia sem inventar metas ou resultados", () => {
      expect(getLatestResult([])).toBeNull();
      expect(getBestResult([], "minimum")).toBeNull();
      expect(getBestResult([], "maximum")).toBeNull();
      expect(getTargetValue(null)).toBeNull();
      expect(getGap(null, null)).toBeNull();
      expect(isCriterionMet(null, null)).toBeNull();
      expect(getImprovement(null, null, "minimum")).toBeNull();
      expect(getTrend(null, null, "minimum")).toBe("unavailable");
      expect(getEvolutionSeries([])).toEqual([]);
    });

    it("Retorna 'unavailable' para tendência quando há apenas um resultado", () => {
      const single = createMockResult("1", 20, "2026-08-01T10:00:00Z");
      expect(getTrend(null, single, "minimum")).toBe("unavailable");
      expect(getTrend(single, single, "minimum")).toBe("unavailable");
      expect(getImprovement(single, single, "minimum")).toBeNull();
    });

    it("Detecta evolução ('improving'), regressão ('declining') e estabilidade ('stable') para métricas 'minimum'", () => {
      const res1 = createMockResult("1", 10, "2026-08-01T10:00:00Z");
      const res2 = createMockResult("2", 15, "2026-08-05T10:00:00Z");
      const res3 = createMockResult("3", 12, "2026-08-10T10:00:00Z");
      const res4 = createMockResult("4", 12, "2026-08-15T10:00:00Z");

      expect(getTrend(res1, res2, "minimum")).toBe("improving");
      expect(getTrend(res2, res3, "minimum")).toBe("declining");
      expect(getTrend(res3, res4, "minimum")).toBe("stable");
    });

    it("Detecta evolução ('improving') quando tempo diminui em métricas 'maximum'", () => {
      const res1 = createMockResult("1", 600, "2026-08-01T10:00:00Z");
      const res2 = createMockResult("2", 550, "2026-08-05T10:00:00Z");
      const res3 = createMockResult("3", 580, "2026-08-10T10:00:00Z");

      expect(getTrend(res1, res2, "maximum")).toBe("improving");
      expect(getTrend(res2, res3, "maximum")).toBe("declining");
    });

    it("Ordena cronologicamente mesmo se o array de entrada estiver desordenado", () => {
      const r1 = createMockResult("1", 10, "2026-08-01T10:00:00Z");
      const r2 = createMockResult("2", 20, "2026-08-10T10:00:00Z");
      const r3 = createMockResult("3", 15, "2026-08-05T10:00:00Z");

      const latest = getLatestResult([r1, r2, r3]);
      expect(latest?.id).toBe("2");
      expect(latest?.value).toBe(20);

      const series = getEvolutionSeries([r2, r1, r3]);
      expect(series[0].value).toBe(10);
      expect(series[1].value).toBe(15);
      expect(series[2].value).toBe(20);
    });
  });

  describe("Diferenciação de Fontes de Dados (Provenance)", () => {
    it("Preserva corretamente as diferentes origens canônicas de dados", () => {
      const manualRes = createMockResult("1", 20, "2026-08-01T10:00:00Z", 1, "manual");
      const watchRes = createMockResult("2", 22, "2026-08-05T10:00:00Z", 1, "watch");
      const appRes = createMockResult("3", 24, "2026-08-10T10:00:00Z", 1, "external_app");
      const officialRes = createMockResult("4", 25, "2026-08-15T10:00:00Z", 1, "official_test");

      expect(manualRes.source).toBe("manual");
      expect(watchRes.source).toBe("watch");
      expect(appRes.source).toBe("external_app");
      expect(officialRes.source).toBe("official_test");
    });
  });

  describe("Formatação e Conversão de Métrica", () => {
    it("Converte minutos e segundos em segundos numéricos", () => {
      expect(parseTimeToSeconds("12:00")).toBe(720);
      expect(parseTimeToSeconds("08:30")).toBe(510);
      expect(parseTimeToSeconds("8.5")).toBe(8.5);
      expect(parseTimeToSeconds(45)).toBe(45);
      expect(parseTimeToSeconds("")).toBe(0);
    });

    it("Formata segundos para exibição clara em mm:ss ou ss", () => {
      expect(formatSecondsToTime(720)).toBe("12:00");
      expect(formatSecondsToTime(510)).toBe("08:30");
      expect(formatSecondsToTime(8.5)).toBe("8.50s");
      expect(formatSecondsToTime(30)).toBe("30s");
    });

    it("Formata valores de métrica com unidade correta", () => {
      expect(formatMetricValue(30, "repetitions", "repetitions")).toBe("30 reps");
      expect(formatMetricValue(2400, "distance", "meters")).toBe("2.400 m");
      expect(formatMetricValue(720, "time", "seconds")).toBe("12:00");
      expect(formatMetricValue(null, "repetitions", "repetitions")).toBe("—");
    });
  });

  describe("Validação de Entradas e Segurança", () => {
    const testMock: TafTest = {
      id: "test-1",
      taf_profile_id: "prof-1",
      name: "Corrida 12 min",
      metric_type: "distance",
      unit: "meters",
      attempts_allowed: 2,
      sort_order: 1,
    };

    it("Rejeita valores negativos", () => {
      const res = validateTafResultInput({ tafTestId: "test-1", value: -10 }, testMock);
      expect(res.valid).toBe(false);
      expect(res.error).toContain("maior ou igual a zero");
    });

    it("Rejeita tentativas menores que 1", () => {
      const res = validateTafResultInput({ tafTestId: "test-1", value: 2000, attemptNumber: 0 }, testMock);
      expect(res.valid).toBe(false);
    });

    it("Rejeita ID de teste divergente", () => {
      const res = validateTafResultInput({ tafTestId: "outro-id", value: 2000 }, testMock);
      expect(res.valid).toBe(false);
    });
  });
});
