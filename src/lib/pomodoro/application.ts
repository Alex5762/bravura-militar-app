import { calculateElapsedSeconds } from "@/lib/pomodoro/domain";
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
  action: "finish" | "interrupt",
): CreateStudySessionInput {
  const startedAt = normalizeDate(input.startedAt);
  const endedAt = normalizeDate(input.endedAt);

  return {
    startedAt,
    endedAt,
    moduleId: input.moduleId ?? null,
    ...(action === "interrupt" ? { status: "interrupted" as const } : {}),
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

    async finish(input) {
      return repository.createStudySession(buildInput(input, "finish"));
    },

    async interrupt(input) {
      return repository.createStudySession(buildInput(input, "interrupt"));
    },

    history(options) {
      return repository.getStudySessions(options);
    },
  };
}
