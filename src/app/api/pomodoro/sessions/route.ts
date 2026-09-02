import { NextRequest, NextResponse } from "next/server";
import { createPomodoroApplication } from "@/lib/pomodoro/application";
import {
  createStudySession,
  getAuthenticatedStudyUserId,
  getStudySessions,
} from "@/lib/pomodoro/server-repository";
import type { StudySessionRepository } from "@/types/pomodoro";

export const runtime = "nodejs";

type SessionAction = "start" | "finish" | "interrupt";

function createRepository(userId: string): StudySessionRepository {
  return {
    createStudySession: (input) => createStudySession(userId, input),
    getStudySessions: (options) => getStudySessions(userId, options),
  };
}

function isAction(value: unknown): value is SessionAction {
  return value === "start" || value === "finish" || value === "interrupt";
}

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthenticatedStudyUserId();
    if (!userId) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const params = req.nextUrl.searchParams;
    const from = params.get("from") || undefined;
    const to = params.get("to") || undefined;
    const rawLimit = params.get("limit");
    const parsedLimit = rawLimit ? Number(rawLimit) : undefined;

    if (parsedLimit !== undefined && (!Number.isFinite(parsedLimit) || parsedLimit < 1)) {
      return NextResponse.json({ error: "Limite inválido." }, { status: 400 });
    }

    const repository = createRepository(userId);
    const application = createPomodoroApplication(repository);
    const history = await application.history({
      from,
      to,
      limit: parsedLimit,
    });

    return NextResponse.json({ history });
  } catch (error) {
    console.error("Erro ao consultar sessões Pomodoro:", error);
    return NextResponse.json(
      { error: "Falha ao consultar sessões de estudo." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthenticatedStudyUserId();
    if (!userId) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const { action, startedAt, endedAt, moduleId } = body as Record<string, unknown>;

    if (!isAction(action)) {
      return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
    }

    const repository = createRepository(userId);
    const application = createPomodoroApplication(repository);

    if (action === "start") {
      const result = application.start({
        startedAt: typeof startedAt === "string" ? startedAt : undefined,
        moduleId: typeof moduleId === "string" ? moduleId : null,
      });

      return NextResponse.json({ success: true, action, session: result });
    }

    if (typeof startedAt !== "string" || !startedAt.trim()) {
      return NextResponse.json(
        { error: "startedAt é obrigatório para finalizar ou interromper uma sessão." },
        { status: 400 },
      );
    }

    const input = {
      startedAt,
      endedAt: typeof endedAt === "string" ? endedAt : undefined,
      moduleId: typeof moduleId === "string" ? moduleId : null,
    };

    const session =
      action === "finish"
        ? await application.finish(input)
        : await application.interrupt(input);

    return NextResponse.json({ success: true, action, session });
  } catch (error) {
    console.error("Erro na operação Pomodoro:", error);
    return NextResponse.json(
      { error: "Falha ao processar sessão de estudo." },
      { status: 500 },
    );
  }
}
