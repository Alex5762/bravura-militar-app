import { createClient } from "@/lib/supabase/server";
import {
  calculateElapsedSeconds,
  resolveFocusSession,
} from "@/lib/pomodoro/domain";
import type {
  CreateStudySessionInput,
  StudySession,
} from "@/types/pomodoro";

function mapStudySession(row: Record<string, unknown>): StudySession {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startedAt: String(row.started_at),
    endedAt: String(row.ended_at),
    netDurationSeconds: Number(row.net_duration_seconds),
    status: row.status === "completed" ? "completed" : "interrupted",
    moduleId: row.module_id ? String(row.module_id) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function getAuthenticatedStudyUserId(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user.id;
}

export async function createStudySession(
  userId: string,
  input: CreateStudySessionInput,
): Promise<StudySession> {
  if (!userId) throw new Error("Usuário não autenticado.");

  const startedAt = new Date(input.startedAt);
  const endedAt = new Date(input.endedAt);

  if (Number.isNaN(startedAt.getTime()) || Number.isNaN(endedAt.getTime())) {
    throw new Error("Datas da sessão inválidas.");
  }

  const netDurationSeconds = calculateElapsedSeconds(startedAt, endedAt);
  const status =
    input.status === "interrupted"
      ? "interrupted"
      : resolveFocusSession(netDurationSeconds).status;

  const supabase = createClient();
  const { data, error } = await supabase
    .from("study_sessions")
    .insert({
      user_id: userId,
      started_at: startedAt.toISOString(),
      ended_at: endedAt.toISOString(),
      net_duration_seconds: netDurationSeconds,
      status,
      module_id: input.moduleId || null,
    })
    .select(
      "id, user_id, started_at, ended_at, net_duration_seconds, status, module_id, created_at, updated_at",
    )
    .single();

  if (error || !data) {
    console.error("Erro ao persistir sessão de estudo:", error);
    throw new Error(error?.message || "Falha ao registrar sessão de estudo.");
  }

  return mapStudySession(data as Record<string, unknown>);
}

export async function getStudySessions(
  userId: string,
  options: { from?: string; to?: string; limit?: number } = {},
): Promise<StudySession[]> {
  if (!userId) throw new Error("Usuário não autenticado.");

  const supabase = createClient();
  let query = supabase
    .from("study_sessions")
    .select(
      "id, user_id, started_at, ended_at, net_duration_seconds, status, module_id, created_at, updated_at",
    )
    .eq("user_id", userId)
    .order("started_at", { ascending: false });

  if (options.from) query = query.gte("started_at", options.from);
  if (options.to) query = query.lte("started_at", options.to);
  if (options.limit) query = query.limit(Math.min(Math.max(options.limit, 1), 100));

  const { data, error } = await query;
  if (error) {
    console.error("Erro ao consultar sessões de estudo:", error);
    throw new Error(error.message || "Falha ao consultar sessões de estudo.");
  }

  return (data || []).map((row) => mapStudySession(row as Record<string, unknown>));
}
