import { NextRequest, NextResponse } from "next/server";
import { validateTafResultInput } from "@/lib/taf/domain";
import {
  getAuthenticatedTafUserId,
  getTafTestById,
  createTafResult,
} from "@/lib/taf/server-repository";
import { CreateTafResultInput } from "@/types/taf";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthenticatedTafUserId();
    if (!userId) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const tafTestId = typeof body?.tafTestId === "string" ? body.tafTestId : "";
    const value = typeof body?.value === "number" ? body.value : Number(body?.value);
    const attemptNumber = typeof body?.attemptNumber === "number" ? body.attemptNumber : 1;
    const recordedAt = typeof body?.recordedAt === "string" ? body.recordedAt : undefined;
    const notes = typeof body?.notes === "string" ? body.notes.trim() : undefined;

    if (!tafTestId || !Number.isFinite(value)) {
      return NextResponse.json(
        { error: "tafTestId e valor numérico válido são obrigatórios." },
        { status: 400 }
      );
    }

    const test = await getTafTestById(tafTestId);
    if (!test) {
      return NextResponse.json({ error: "Teste físico não encontrado." }, { status: 404 });
    }

    const input: CreateTafResultInput = {
      tafTestId,
      value,
      attemptNumber,
      recordedAt,
      notes,
    };

    const validation = validateTafResultInput(input, test);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const newResult = await createTafResult(userId, input);
    return NextResponse.json({ success: true, result: newResult });
  } catch (err) {
    console.error("Erro no endpoint POST /api/taf/results:", err);
    return NextResponse.json(
      { error: "Erro interno no processamento do resultado TAF." },
      { status: 500 }
    );
  }
}
