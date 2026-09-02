"use client";

import { useState } from "react";
import { TafTest, CreateTafResultInput } from "@/types/taf";
import { parseTimeToSeconds } from "@/lib/taf/domain";
import { Dumbbell, Calendar, Flag, FileText, AlertCircle, Loader2, X } from "lucide-react";

interface TafResultModalProps {
  tests: TafTest[];
  initialTestId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * Retorna a data civil local no formato aceito pelo input type="date".
 * Não usa ISO UTC para evitar divergência de calendário perto da meia-noite.
 */
function getLocalDateInputValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/**
 * Converte uma data civil escolhida pelo aluno em um timestamp estável,
 * evitando que `new Date("YYYY-MM-DD")` interprete a data como meia-noite UTC
 * e faça o histórico cair no dia anterior no fuso local.
 */
function dateInputToIso(recordedDate: string): string {
  const [year, month, day] = recordedDate.split("-").map(Number);

  if (!year || !month || !day) {
    throw new Error("Data da realização inválida.");
  }

  return new Date(year, month - 1, day, 12, 0, 0, 0).toISOString();
}

export function TafResultModal({
  tests,
  initialTestId,
  isOpen,
  onClose,
  onSuccess,
}: TafResultModalProps) {
  const [selectedTestId, setSelectedTestId] = useState<string>(
    initialTestId || tests[0]?.id || ""
  );
  const [inputValue, setInputValue] = useState<string>("");
  const [recordedDate, setRecordedDate] = useState<string>(getLocalDateInputValue());
  const [attemptNumber, setAttemptNumber] = useState<number>(1);
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentTest = tests.find((t) => t.id === selectedTestId) || tests[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTest) return;

    let numericValue = 0;
    if (currentTest.metric_type === "time") {
      numericValue = parseTimeToSeconds(inputValue);
      if (numericValue <= 0) {
        setErrorMessage("Por favor, informe um tempo válido (ex: 12:00 ou segundos).");
        return;
      }
    } else {
      numericValue = parseFloat(inputValue);
      if (isNaN(numericValue) || numericValue < 0) {
        setErrorMessage("Por favor, informe um valor numérico maior ou igual a zero.");
        return;
      }
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/taf/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tafTestId: currentTest.id,
          value: numericValue,
          attemptNumber,
          recordedAt: dateInputToIso(recordedDate),
          notes: notes.trim() || undefined,
        } as CreateTafResultInput),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Erro ao registrar resultado de treino.");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Erro no registro manual:", err);
      setErrorMessage(err.message || "Não foi possível registrar o resultado.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="taf-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0B1120] border border-gray-800 p-6 sm:p-8 space-y-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div>
              <h2 id="taf-modal-title" className="text-base sm:text-lg font-extrabold text-white">
                Registrar Desempenho Físico
              </h2>
              <span className="text-[11px] text-amber-400 font-semibold block">
                Origem: Registro manual do aluno
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
            aria-label="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mensagem de Erro se houver */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Seletor de Teste */}
          <div className="space-y-1.5">
            <label htmlFor="test-select" className="text-xs font-bold text-gray-300">
              Exercício / Teste Físico
            </label>
            <select
              id="test-select"
              value={selectedTestId}
              onChange={(e) => {
                setSelectedTestId(e.target.value);
                setInputValue("");
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-sm text-white focus:outline-none focus:border-amber-500/50"
            >
              {tests.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.unit === "repetitions" ? "Repetições" : t.unit === "meters" ? "Metros" : "Tempo"})
                </option>
              ))}
            </select>
          </div>

          {/* Campo de Resultado com Dica de Unidade */}
          <div className="space-y-1.5">
            <label htmlFor="result-value" className="text-xs font-bold text-gray-300">
              Resultado Alcançado{" "}
              <span className="text-gray-500 font-normal">
                {currentTest?.unit === "repetitions"
                  ? "(quantidade de repetições)"
                  : currentTest?.unit === "meters"
                  ? "(distância em metros)"
                  : "(em segundos ou mm:ss, ex: 12:00)"}
              </span>
            </label>
            <input
              id="result-value"
              type="text"
              required
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                currentTest?.unit === "repetitions"
                  ? "Ex: 25"
                  : currentTest?.unit === "meters"
                  ? "Ex: 2400"
                  : "Ex: 12:00 ou 720"
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50"
            />
          </div>

          {/* Grid de Data e Tentativa */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="recorded-date" className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-500" />
                <span>Data da Realização</span>
              </label>
              <input
                id="recorded-date"
                type="date"
                required
                value={recordedDate}
                onChange={(e) => setRecordedDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-sm text-white focus:outline-none focus:border-amber-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="attempt-select" className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-gray-500" />
                <span>Tentativa</span>
              </label>
              <select
                id="attempt-select"
                value={attemptNumber}
                onChange={(e) => setAttemptNumber(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-sm text-white focus:outline-none focus:border-amber-500/50"
              >
                {Array.from({ length: currentTest?.attempts_allowed || 2 }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num}ª tentativa
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Observações Opcionais */}
          <div className="space-y-1.5">
            <label htmlFor="notes-field" className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-gray-500" />
              <span>Observações (opcional)</span>
            </label>
            <input
              id="notes-field"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Treino em pista de atletismo, clima quente"
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50"
            />
          </div>

          {/* Ações */}
          <div className="pt-4 border-t border-gray-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white bg-gray-900 border border-gray-800 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white bg-amber-600 hover:bg-amber-500 transition shadow-lg shadow-amber-950/40 flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : (
                <span>Salvar Resultado</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
