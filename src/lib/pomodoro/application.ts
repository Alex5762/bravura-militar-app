import {
  calculateElapsedSeconds,
  resolveFocusSession,
} from "@/lib/pomodoro/domain";
import type {
  CreateStudySessionInput,
  StudySession,
  StudySessionRepository,
} from "@/types/pomodoro";

export interface StartPomodoroInput {
  startedAt?: string;
  moduleId?: string | null;
}

export interface FinishPomodoroInput {
  startedAt: string;
  endedAt?: string;
  moduleId?: string | null;
}

export interface InterruptPomodoroInput {
  startedAt: string;
  endedAt?: string;
  moduleId?: string | null;
}

export interface PomodoroApplication {
  start(input?: StartPomodoroInput): { startedAt: string; moduleId: string | null };
  finish(input: FinishPomodoroInput): Promise<StudySession>;
  interrupt(input: InterruptPomodoroInput): Promise<StudySession>;
  history(options?: { from?: string; to?: string; limit?: number }): Promise<StudySession[]>;
}

function normalizeDate(value?: string): string {
  const date = value ? new Date(value) : new Date();
  if (!Number.isFinite(date.getTime())) {
    throw new Error("Data inválida para sessão de estudo.");
  }
  return date.toISOString();
}

function buildInput(
  input: FinishPomodoroInput | InterruptPomodoroInput,
  forceStatus: "completed" | "interrupted",
): CreateStudySessionInput {
  const startedAt = normalizeDate(input.startedAt);
  const endedAt = normalizeDate(input.endedAt);
  const elapsed = calculateElapsedSeconds(startedAt, endedAt);
  const resolved = resolveFocusSession(elapsed);

  return {
    startedAt,
    endedAt,
    moduleId: input.moduleId ?? null,
    // O repository/server deve usar os timestamps como fonte de verdade.
    // forceStatus documenta a intenção do caso de uso; a persistência deve
    // continuar protegida pelas regras de domínio/banco.
    ...(forceStatus === "interrupted" || resolved.status === "interrupted"
      ? {}
      : {}),
  };
}

export function createPomodoroApplication(
  repository: StudySessionRepository,
): PomodoroApplication {
  return {
    start(input = {}) {
      return {
        startedAt: normalizeDate(input.startedAt),
        moduleId: input.moduleId ?? null,
      };
    },

    finish(input) {
      return repository.createStudySession(buildInput(input, "completed"));
    },

    interrupt(input) {
      return repository.createStudySession(buildInput(input, "interrupted"));
    },

    history(options) {
      return repository.getStudySessions(options);
    },
  };
}
