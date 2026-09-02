import type { PomodoroState, StudySessionStatus } from "@/lib/pomodoro/domain";

export type { PomodoroState, StudySessionStatus };

export interface StudySession {
  id: string;
  userId: string;
  startedAt: string;
  endedAt: string;
  netDurationSeconds: number;
  status: StudySessionStatus;
  moduleId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudySessionInput {
  startedAt: string;
  endedAt: string;
  moduleId?: string | null;
  status?: StudySessionStatus;
}

export interface StudySessionRepository {
  createStudySession(input: CreateStudySessionInput): Promise<StudySession>;
  getStudySessions(options?: { from?: string; to?: string; limit?: number }): Promise<StudySession[]>;
}

export interface PomodoroTimerSnapshot {
  state: PomodoroState;
  startedAt: string | null;
  remainingSeconds: number;
  cycleCount: number;
}
