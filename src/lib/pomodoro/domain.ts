export const POMODORO_FOCUS_SECONDS = 25 * 60;
export const POMODORO_BREAK_SECONDS = 5 * 60;

export type PomodoroState =
  | "idle"
  | "focusing"
  | "break"
  | "completed"
  | "interrupted";

export type StudySessionStatus = "completed" | "interrupted";

export interface FocusSessionResult {
  status: StudySessionStatus;
  netDurationSeconds: number;
}

export interface PomodoroCycleResult {
  focusDurationSeconds: number;
  breakDurationSeconds: number;
}

/**
 * Converte uma entrada de data em timestamp de forma determinística.
 * Datas inválidas retornam null para que a camada de domínio não invente duração.
 */
function toTimestamp(input: string | number | Date): number | null {
  const timestamp = input instanceof Date ? input.getTime() : new Date(input).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

/**
 * Calcula o tempo líquido decorrido entre início e fim.
 * O resultado é sempre inteiro, não-negativo e limitado ao instante informado.
 */
export function calculateElapsedSeconds(
  startedAt: string | number | Date,
  endedAt: string | number | Date,
): number {
  const start = toTimestamp(startedAt);
  const end = toTimestamp(endedAt);

  if (start === null || end === null || end <= start) return 0;

  return Math.floor((end - start) / 1000);
}

/**
 * Determina o resultado de uma sessão de foco.
 * A sessão só é concluída quando o ciclo de 25 minutos foi atingido;
 * encerramentos anteriores são registrados como interrompidos.
 */
export function resolveFocusSession(
  netDurationSeconds: number,
  targetSeconds = POMODORO_FOCUS_SECONDS,
): FocusSessionResult {
  const duration = normalizeDuration(netDurationSeconds);
  const target = normalizeDuration(targetSeconds);

  return {
    status: duration >= target ? "completed" : "interrupted",
    netDurationSeconds: duration,
  };
}

/**
 * Normaliza uma duração para um número inteiro de segundos válido.
 */
export function normalizeDuration(seconds: number): number {
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  return Math.floor(seconds);
}

/**
 * Estados válidos do ciclo de Pomodoro.
 * O intervalo de 5 minutos é parte do ciclo e não gera study_session.
 */
export function canTransition(from: PomodoroState, to: PomodoroState): boolean {
  const transitions: Record<PomodoroState, PomodoroState[]> = {
    idle: ["focusing"],
    focusing: ["break", "interrupted"],
    break: ["focusing", "interrupted"],
    completed: [],
    interrupted: [],
  };

  return transitions[from].includes(to);
}

export function getNextState(
  state: Extract<PomodoroState, "focusing" | "break">,
): Extract<PomodoroState, "break" | "focusing"> {
  return state === "focusing" ? "break" : "focusing";
}

/**
 * Retorna o tempo restante de uma etapa sem depender de ticks de setInterval.
 * O relógio visual pode atualizar por intervalo, mas o valor é derivado de timestamps.
 */
export function getRemainingSeconds(
  startedAt: string | number | Date,
  now: string | number | Date,
  durationSeconds: number,
): number {
  const duration = normalizeDuration(durationSeconds);
  const elapsed = calculateElapsedSeconds(startedAt, now);
  return Math.max(0, duration - elapsed);
}

export function createFocusSessionResult(
  startedAt: string | number | Date,
  endedAt: string | number | Date,
): FocusSessionResult {
  return resolveFocusSession(calculateElapsedSeconds(startedAt, endedAt));
}

export function createPomodoroCycleResult(): PomodoroCycleResult {
  return {
    focusDurationSeconds: POMODORO_FOCUS_SECONDS,
    breakDurationSeconds: POMODORO_BREAK_SECONDS,
  };
}
