"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ErrorNotebookItem, QuestionSubject } from "@/types";
import { SUBJECT_LABELS } from "@/lib/questions";
import {
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Filter,
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ErrorNotebookListProps {
  initialItems: ErrorNotebookItem[];
  userId: string;
}

export function ErrorNotebookList({ initialItems, userId }: ErrorNotebookListProps) {
  const router = useRouter();
  const supabase = createClient();

  const [items, setItems] = useState<ErrorNotebookItem[]>(initialItems);
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<"pending" | "resolved" | "all">("pending");
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);

  // Estatísticas do Caderno de Erros
  const pendingCount = items.filter((i) => !i.resolved).length;
  const resolvedCount = items.filter((i) => i.resolved).length;

  const filteredItems = items.filter((item) => {
    const subjectMatch =
      selectedSubject === "all" || item.question?.subject === selectedSubject;
    const statusMatch =
      selectedStatus === "all" ||
      (selectedStatus === "pending" && !item.resolved) ||
      (selectedStatus === "resolved" && item.resolved);
    return subjectMatch && statusMatch;
  });

  const toggleExpand = (id: string) => {
    setExpandedNotes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Gerar Simulado de Recuperação
  const handleGenerateRecovery = async () => {
    const pendingQuestions = items.filter((i) => !i.resolved && i.question);
    if (pendingQuestions.length === 0) return;

    setIsGenerating(true);
    try {
      const questionCount = pendingQuestions.length;

      // Cria sessão de recuperação
      let sessionId = `recovery-${Date.now()}`;
      if (userId) {
        const { data: newSession } = await supabase
          .from("exam_sessions")
          .insert({
            user_id: userId,
            exam_type: "recuperacao_erros",
            target_exam: pendingQuestions[0]?.question?.target_exam || "ESA",
            filters: {
              recovered_error_count: questionCount,
            },
            total_questions: questionCount,
            time_limit_seconds: questionCount * 180,
            status: "in_progress",
          })
          .select("id")
          .single();

        if (newSession) {
          sessionId = newSession.id;
        }
      }

      const recoveryQuestionIds = pendingQuestions.map((i) => i.question_id);

      sessionStorage.setItem(
        `exam_config_${sessionId}`,
        JSON.stringify({
          targetExam: pendingQuestions[0]?.question?.target_exam || "ESA",
          selectedSubjects: Array.from(
            new Set(pendingQuestions.map((i) => i.question!.subject))
          ),
          questionCount: questionCount,
          timeLimitSeconds: questionCount * 180,
          difficulty: "medio",
          recoveryQuestionIds: recoveryQuestionIds,
        })
      );

      router.push(`/provas/${sessionId}`);
    } catch (err) {
      console.error("Erro ao gerar simulado de recuperação:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header do Caderno com Ação de Recuperação */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0A192F] border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recuperação Ativa & Reincidência de Erros</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Caderno de Erros Inteligente
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 max-w-xl leading-relaxed">
            Todas as questões erradas em simulados são catalogadas aqui automaticamente para que você identifique pontos cegos e treine até gabaritar.
          </p>
        </div>

        {/* Botão de 1 Clique: Simulado de Recuperação */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={handleGenerateRecovery}
            disabled={pendingCount === 0 || isGenerating}
            className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-black text-xs shadow-lg shadow-amber-500/10 hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
            <span>Gerar Simulado de Recuperação ({pendingCount} pendentes)</span>
          </button>
        </div>
      </div>

      {/* Barra de Filtros por Matéria e Status */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Abas de Status: Pendentes vs Superadas */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedStatus("pending")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              selectedStatus === "pending"
                ? "bg-amber-500 text-gray-950 font-black shadow-sm"
                : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Pendentes ({pendingCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus("resolved")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              selectedStatus === "resolved"
                ? "bg-emerald-500 text-gray-950 font-black shadow-sm"
                : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Superadas ({resolvedCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              selectedStatus === "all"
                ? "bg-gray-800 text-white font-bold"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Todas ({items.length})
          </button>
        </div>

        {/* Filtro por Matéria */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedSubject("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
              selectedSubject === "all"
                ? "bg-gray-800 text-white font-bold"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Todas as Matérias
          </button>
          {["matematica", "portugues", "fisica", "direito", "historia"].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSubject(sub)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                selectedSubject === sub
                  ? "bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {SUBJECT_LABELS[sub as QuestionSubject] || sub}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Questões do Caderno */}
      {filteredItems.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Nenhum erro nesta categoria!</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            {selectedStatus === "pending"
              ? "Parabéns, você não possui questões pendentes de recuperação neste filtro. Continue praticando simulados!"
              : "Nenhuma questão encontrada para os filtros selecionados."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item, idx) => {
            const q = item.question;
            if (!q) return null;
            const isExpanded = expandedNotes.has(item.id);

            return (
              <div
                key={item.id}
                className={`p-6 rounded-3xl border transition ${
                  item.resolved
                    ? "bg-[#0F172A] border-emerald-500/30 opacity-80"
                    : "bg-[#0F172A] border-gray-800 hover:border-gray-700"
                }`}
              >
                {/* Header do Card */}
                <div className="flex items-center justify-between gap-4 border-b border-gray-800/80 pb-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-white">
                      Item #{idx + 1}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-gray-900 border border-gray-800 text-amber-400">
                      {SUBJECT_LABELS[q.subject] || q.subject} · {q.topic}
                    </span>
                    <span className="text-xs text-gray-500">{q.source_exam}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20">
                      {item.times_wrong}x errada
                    </span>

                    {item.resolved && (
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Superada</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
                      aria-label="Ver detalhes"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Enunciado */}
                <div className="text-xs sm:text-sm text-gray-200 mt-4 leading-relaxed font-medium">
                  {q.statement}
                </div>

                {/* Gabarito e Resolução quando expandido */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-800/80 space-y-3 animate-in fade-in">
                    <div className="p-4 rounded-2xl bg-gray-900 border border-gray-800 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            Alternativa Correta: Opção {String.fromCharCode(65 + q.correct_option_index)} (
                            {q.options[q.correct_option_index]})
                          </span>
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed pt-1 border-t border-gray-800/80">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
