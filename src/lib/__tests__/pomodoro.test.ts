import { describe, expect, it } from "vitest";
import {
  POMODORO_FOCUS_SECONDS,
  calculateElapsedSeconds,
  createFocusSessionResult,
  resolveFocusSession,
} from "../pomodoro/domain";
import { createPomodoroApplication } from "../pomodoro/application";
import type {
  CreateStudySessionInput,
  StudySession,
  StudySessionRepository,
} from "../../types/pomodoro";

/**
 * Cria um repositório mock que simula fielmente a autoridade do servidor
 * ao persistir a sessão de estudo com derivação de status baseada na duração real.
 */
function createMockRepository(): {
  repository: StudySessionRepository;
  createdSessions: CreateStudySessionInput[];
} {
  const createdSessions: CreateStudySessionInput[] = [];

  const repository: StudySessionRepository = {
    async createStudySession(input: CreateStudySessionInput): Promise<StudySession> {
      createdSessions.push(input);

      const netDurationSeconds = calculateElapsedSeconds(input.startedAt, input.endedAt);
      const calculatedStatus = resolveFocusSession(netDurationSeconds).status;
      const finalStatus = input.status === "interrupted" ? "interrupted" : calculatedStatus;

      return {
        id: "session-test-id",
        userId: "user-test-id",
        startedAt: input.startedAt,
        endedAt: input.endedAt,
        netDurationSeconds,
        status: finalStatus,
        moduleId: input.moduleId ?? null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    },

    async getStudySessions(): Promise<StudySession[]> {
      return [];
    },
  };

  return { repository, createdSessions };
}

describe("Pomodoro Domain — Regras Canônicas de Foco e Duração", () => {
  const BASE_DATE = new Date("2026-09-03T12:00:00.000Z");

  function addSeconds(date: Date, seconds: number): Date {
    return new Date(date.getTime() + seconds * 1000);
  }

  // Caso 1 — 24:59 (1499 segundos)
  it("Caso 1 — 24:59 (1499 segundos): deve resultar em status 'interrupted'", () => {
    const startedAt = BASE_DATE.toISOString();
    const endedAt = addSeconds(BASE_DATE, 1499).toISOString();

    const elapsed = calculateElapsedSeconds(startedAt, endedAt);
    expect(elapsed).toBe(1499);

    const result = resolveFocusSession(elapsed);
    expect(result.status).toBe("interrupted");
    expect(result.netDurationSeconds).toBe(1499);

    const directResult = createFocusSessionResult(startedAt, endedAt);
    expect(directResult.status).toBe("interrupted");
  });

  // Caso 2 — 25:00 (1500 segundos)
  it("Caso 2 — 25:00 (1500 segundos): deve atingir a meta e resultar em status 'completed'", () => {
    const startedAt = BASE_DATE.toISOString();
    const endedAt = addSeconds(BASE_DATE, 1500).toISOString();

    const elapsed = calculateElapsedSeconds(startedAt, endedAt);
    expect(elapsed).toBe(POMODORO_FOCUS_SECONDS);
    expect(elapsed).toBe(1500);

    const result = resolveFocusSession(elapsed);
    expect(result.status).toBe("completed");
    expect(result.netDurationSeconds).toBe(1500);

    const directResult = createFocusSessionResult(startedAt, endedAt);
    expect(directResult.status).toBe("completed");
  });

  // Caso 3 — acima de 25 minutos (1501 segundos)
  it("Caso 3 — >25 min (1501 segundos): deve resultar em status 'completed'", () => {
    const startedAt = BASE_DATE.toISOString();
    const endedAt = addSeconds(BASE_DATE, 1501).toISOString();

    const elapsed = calculateElapsedSeconds(startedAt, endedAt);
    expect(elapsed).toBe(1501);

    const result = resolveFocusSession(elapsed);
    expect(result.status).toBe("completed");
    expect(result.netDurationSeconds).toBe(1501);

    const directResult = createFocusSessionResult(startedAt, endedAt);
    expect(directResult.status).toBe("completed");
  });

  // Caso 6 — Duração inválida
  describe("Caso 6 — Validação de datas inválidas ou inconsistentes", () => {
    it("deve retornar 0 segundos quando endedAt <= startedAt", () => {
      const startedAt = BASE_DATE.toISOString();
      const endedAtSame = BASE_DATE.toISOString();
      const endedAtBefore = addSeconds(BASE_DATE, -60).toISOString();

      expect(calculateElapsedSeconds(startedAt, endedAtSame)).toBe(0);
      expect(calculateElapsedSeconds(startedAt, endedAtBefore)).toBe(0);

      const resultSame = resolveFocusSession(calculateElapsedSeconds(startedAt, endedAtSame));
      expect(resultSame.status).toBe("interrupted");
      expect(resultSame.netDurationSeconds).toBe(0);
    });

    it("deve retornar 0 segundos quando alguma data for inválida", () => {
      expect(calculateElapsedSeconds("data-invalida", BASE_DATE.toISOString())).toBe(0);
      expect(calculateElapsedSeconds(BASE_DATE.toISOString(), "data-invalida")).toBe(0);
    });
  });
});

describe("Pomodoro Application — Integração de Casos de Uso e Autoridade do Servidor", () => {
  const BASE_DATE = new Date("2026-09-03T12:00:00.000Z");

  function addSeconds(date: Date, seconds: number): Date {
    return new Date(date.getTime() + seconds * 1000);
  }

  it("finish() com 1499s deve persistir como 'interrupted' e NÃO permitir forçar 'completed'", async () => {
    const { repository, createdSessions } = createMockRepository();
    const app = createPomodoroApplication(repository);

    const session = await app.finish({
      startedAt: BASE_DATE.toISOString(),
      endedAt: addSeconds(BASE_DATE, 1499).toISOString(),
    });

    expect(createdSessions[0].status).toBeUndefined(); // finish() não envia status hardcoded
    expect(session.netDurationSeconds).toBe(1499);
    expect(session.status).toBe("interrupted");
  });

  it("finish() com 1500s deve persistir como 'completed'", async () => {
    const { repository, createdSessions } = createMockRepository();
    const app = createPomodoroApplication(repository);

    const session = await app.finish({
      startedAt: BASE_DATE.toISOString(),
      endedAt: addSeconds(BASE_DATE, 1500).toISOString(),
    });

    expect(createdSessions[0].status).toBeUndefined();
    expect(session.netDurationSeconds).toBe(1500);
    expect(session.status).toBe("completed");
  });

  // Caso 4 — Interrupção precoce
  it("Caso 4 — interrupt() precoce (300s): deve persistir como 'interrupted'", async () => {
    const { repository, createdSessions } = createMockRepository();
    const app = createPomodoroApplication(repository);

    const session = await app.interrupt({
      startedAt: BASE_DATE.toISOString(),
      endedAt: addSeconds(BASE_DATE, 300).toISOString(),
    });

    expect(createdSessions[0].status).toBe("interrupted");
    expect(session.netDurationSeconds).toBe(300);
    expect(session.status).toBe("interrupted");
  });

  // Caso 5 — Interrupção após o tempo-alvo
  it("Caso 5 — interrupt() após tempo-alvo (1600s): ação explícita de interrupção prevalece como 'interrupted'", async () => {
    const { repository, createdSessions } = createMockRepository();
    const app = createPomodoroApplication(repository);

    const session = await app.interrupt({
      startedAt: BASE_DATE.toISOString(),
      endedAt: addSeconds(BASE_DATE, 1600).toISOString(),
    });

    // Decisão arquitetural documentada: Quando o aluno clica explicitamente em "Interromper",
    // a ação explícita tem autoridade para marcar a sessão como interrupted.
    expect(createdSessions[0].status).toBe("interrupted");
    expect(session.netDurationSeconds).toBe(1600);
    expect(session.status).toBe("interrupted");
  });

  it("deve lançar erro se startedAt ou endedAt forem strings de data inválidas na aplicação", async () => {
    const { repository } = createMockRepository();
    const app = createPomodoroApplication(repository);

    await expect(
      app.finish({
        startedAt: "data-invalida",
      }),
    ).rejects.toThrow("Data inválida para sessão de estudo.");
  });
});
