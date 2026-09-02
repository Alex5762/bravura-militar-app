"use client";

import { useState } from "react";
import { TafTestSummary } from "@/types/taf";
import { formatMetricValue, formatSecondsToTime } from "@/lib/taf/domain";
import { TafEvolutionChart } from "./TafEvolutionChart";
import {
  Dumbbell,
  Target,
  Trophy,
  History,
  TrendingUp,
  TrendingDown,
  Minus,
  HelpCircle,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface TafTestCardProps {
  summary: TafTestSummary;
  onOpenRecordModal: (testId: string) => void;
  onDeleteResult: (resultId: string) => Promise<void>;
}

export function TafTestCard({
  summary,
  onOpenRecordModal,
  onDeleteResult,
}: TafTestCardProps) {
  const { test, target, latestResult, bestResult, gap, criterionMet, trend, history, evolutionSeries } = summary;
  const [showHistory, setShowHistory] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const getTrendBadge = () => {
    switch (trend) {
      case "improving":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Evoluindo</span>
          </span>
        );
      case "declining":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-500/10 text-red-400 border border-red-500/30">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Em declínio</span>
          </span>
        );
      case "stable":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
            <Minus className="w-3.5 h-3.5" />
            <span>Estável</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-900 text-gray-400 border border-gray-800">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Sem histórico p/ tendência</span>
          </span>
        );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Deseja realmente remover este registro de treino?")) return;
    setIsDeleting(id);
    try {
      await onDeleteResult(id);
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="p-5 sm:p-7 rounded-3xl bg-[#0F172A] border border-gray-800 hover:border-gray-700 transition shadow-xl space-y-6">
      {/* Top Bar do Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-gray-900 border border-gray-800 text-amber-400">
              {test.category}
            </span>
            {getTrendBadge()}
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white">{test.name}</h3>
        </div>

        <button
          type="button"
          onClick={() => onOpenRecordModal(test.id)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-lg shadow-amber-950/30 flex-shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Registrar Treino</span>
        </button>
      </div>

      {/* Grid de Métricas Principais (Meta, Último, Melhor, Gap) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {/* Meta Oficial */}
        <div className="p-3.5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-1">
          <div className="flex items-center gap-1 text-gray-400 font-semibold">
            <Target className="w-3.5 h-3.5 text-amber-400" />
            <span>Meta do Edital</span>
          </div>
          <p className="text-sm sm:text-base font-extrabold text-white">
            {target ? formatMetricValue(target.target_value, test.metric_type, test.unit) : "Sem meta definida"}
          </p>
          <span className="text-[10px] text-gray-500 block truncate">
            {target?.description || "Critério mínimo oficial"}
          </span>
        </div>

        {/* Último Resultado */}
        <div className="p-3.5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-1">
          <div className="flex items-center gap-1 text-gray-400 font-semibold">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span>Último Registro</span>
          </div>
          <p className="text-sm sm:text-base font-extrabold text-white">
            {latestResult ? formatMetricValue(latestResult.value, test.metric_type, test.unit) : "—"}
          </p>
          <span className="text-[10px] text-gray-500 block truncate">
            {latestResult ? `Data: ${new Date(latestResult.recorded_at).toLocaleDateString("pt-BR")}` : "Nenhum registro"}
          </span>
        </div>

        {/* Melhor Resultado */}
        <div className="p-3.5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-1">
          <div className="flex items-center gap-1 text-gray-400 font-semibold">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Melhor Marca</span>
          </div>
          <p className="text-sm sm:text-base font-extrabold text-amber-300">
            {bestResult ? formatMetricValue(bestResult.value, test.metric_type, test.unit) : "—"}
          </p>
          <span className="text-[10px] text-gray-500 block truncate">
            {bestResult ? `Tentativa ${bestResult.attempt_number}` : "Nenhum registro"}
          </span>
        </div>

        {/* Gap até a Meta */}
        <div
          className={`p-3.5 rounded-2xl border space-y-1 ${
            criterionMet
              ? "bg-emerald-500/10 border-emerald-500/30"
              : gap !== null
              ? "bg-gray-900/70 border-gray-800"
              : "bg-gray-900/40 border-gray-800/60"
          }`}
        >
          <div className="flex items-center gap-1 font-semibold text-gray-400">
            {criterionMet ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span className={criterionMet ? "text-emerald-400" : "text-gray-300"}>
              {criterionMet ? "Status Oficial" : "Distância da Meta"}
            </span>
          </div>
          <p
            className={`text-sm sm:text-base font-extrabold ${
              criterionMet ? "text-emerald-400" : "text-white"
            }`}
          >
            {criterionMet
              ? "Meta Atingida 🎉"
              : gap !== null
              ? `Faltam ${formatMetricValue(gap, test.metric_type, test.unit)}`
              : "Sem dados"}
          </p>
          <span className="text-[10px] text-gray-500 block truncate">
            {criterionMet ? "Dentro do índice do edital" : "Distância real até o corte"}
          </span>
        </div>
      </div>

      {/* Instruções de Execução se existirem */}
      {test.execution_instructions && (
        <div className="p-3 rounded-2xl bg-gray-950/60 border border-gray-800/80 text-[11px] text-gray-400 leading-relaxed">
          <span className="font-bold text-gray-300">Padrão de Execução: </span>
          {test.execution_instructions}
        </div>
      )}

      {/* Gráfico de Evolução */}
      <TafEvolutionChart
        data={evolutionSeries}
        metricType={test.metric_type}
        unit={test.unit}
        targetValue={target?.target_value}
        testName={test.name}
      />

      {/* Botão e Gaveta de Histórico Completo */}
      {history.length > 0 && (
        <div className="pt-2 border-t border-gray-800/60 space-y-3">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition"
          >
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {showHistory ? "Ocultar Histórico Detalhado" : `Ver Histórico Completo (${history.length})`}
            </span>
            {showHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showHistory && (
            <div className="space-y-2 animate-in fade-in">
              <div className="divide-y divide-gray-800/80 rounded-2xl border border-gray-800 bg-gray-950/70 overflow-hidden">
                {history.map((res) => (
                  <div
                    key={res.id}
                    className="p-3 text-xs flex items-center justify-between gap-3 hover:bg-gray-900/40 transition"
                  >
                    <div className="space-y-0.5 truncate">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">
                          {formatMetricValue(res.value, test.metric_type, test.unit)}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          ({res.attempt_number}ª tentativa · {res.source === "manual" ? "manual" : "oficial"})
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-400 truncate">
                        <span>{new Date(res.recorded_at).toLocaleDateString("pt-BR")}</span>
                        {res.notes && <span className="ml-2 text-gray-500 italic">— "{res.notes}"</span>}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isDeleting === res.id}
                      onClick={() => handleDelete(res.id)}
                      className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
                      title="Excluir este registro"
                      aria-label="Excluir registro"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
