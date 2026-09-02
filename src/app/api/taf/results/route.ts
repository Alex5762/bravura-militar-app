import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { validateTafResultInput } from "@/lib/taf/domain";
import { TafTest } from "@/types/taf";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const tafTestId = typeof body?.tafTestId === "string" ? body.tafTestId : (typeof body?.testId === "string" ? body.testId : "");
    const value = typeof body?.value === "number" ? body.value : parseFloat(body?.value);
    const attemptNumber = typeof body?.attemptNumber === "number" ? body.attemptNumber : 1;
    const recordedAt = typeof body?.recordedAt === "string" ? body.recordedAt : new Date().toISOString();
    const notes = typeof body?.notes === "string" ? body.notes.trim() : null;

    if (!tafTestId || isNaN(value)) {
      return NextResponse.json(
        { error: "tafTestId e valor numérico válido são obrigatórios." },
        { status: 400 }
      );
    }

    // Busca o teste para validar os limites de tentativas e regras do edital
    const { data: test, error: testError } = await supabase
      .from("taf_tests")
      .select("id, taf_profile_id, name, metric_type, unit, attempts_allowed, time_limit_seconds, sort_order, created_at")
      .eq("id", tafTestId)
      .maybeSingle();

    if (testError || !test) {
      return NextResponse.json({ error: "Teste físico não encontrado." }, { status: 404 });
    }

    const validation = validateTafResultInput(
      { tafTestId, value, attemptNumber, recordedAt, notes: notes || undefined },
      test as TafTest
    );

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Persiste obrigatoriamente com source = 'manual' e user_id da sessão autenticada (append-only)
    const { data: newResult, error: insertError } = await supabase
      .from("taf_results")
      .insert({
        user_id: user.id,
        taf_test_id: tafTestId,
        value,
        attempt_number: attemptNumber,
        source: "manual",
        notes,
        recorded_at: new Date(recordedAt).toISOString(),
      })
      .select("id, user_id, taf_test_id, attempt_number, value, recorded_at, source, notes, created_at")
      .single();

    if (insertError || !newResult) {
      console.error("Erro ao inserir resultado de TAF:", insertError);
      return NextResponse.json(
        { error: "Não foi possível registrar o resultado do teste físico." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, result: newResult });
  } catch (err: any) {
    console.error("Erro no endpoint POST /api/taf/results:", err);
    return NextResponse.json(
      { error: "Erro interno no processamento do resultado TAF." },
      { status: 500 }
    );
  }
}
