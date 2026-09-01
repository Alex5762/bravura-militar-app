"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { QuestionWithAnswer, ExamSession, TargetExamId, QuestionSubject } from "@/types";
import { formatDuration } from "@/lib/utils";
import { SUBJECT_LABELS, CUTOFF_SCORES } from "@/lib/questions";
import {
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  RotateCcw,
  BookOpen,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  Loader2,
} from "lucide-react";

interface ExamResultViewProps {
  session: ExamSession;
  questions: QuestionWithAnswer[];
  answers: Record<string, number>;
}

export function ExamResultView({
  session,
  questions,
  answers,
}: ExamResultViewProps) {
  const router = useRouter();
  const supabase = createClient();
  const [filterSubject, setFilterSubject] = useState<string>("all");
  const [expandedExplanations, setExpandedExplanations] = useState<Set<string>>(
    new Set(questions.map((q) => q.id)) // Expandido por padrão para revisão rica
  );
  const [isGeneratingRecovery, setIsGeneratingRecovery] = useState(false);

  const totalQuestions = questions.length;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const subjectStats: Record<
    string,
    { total: number; correct: number; wrong: number }
  > = {};

  const wrongQuestionIds: string[] = [];

  questions.forEach((q) => {
    const selected = answers[q.id];
    const isAnswered = selected !== undefined;
    const isCorrect = isAnswered && selected === q.correct_option_index;

    if (!subjectStats[q.subject]) {
      subjectStats[q.subject] = { total: 0, correct: 0, wrong: 0 };
    }
    subjectStats[q.subject].total++;

    if (!isAnswered) {
      unansweredCount++;
      wrongQuestionIds.push(q.id);
    } else if (isCorrect) {
      correctCount++;
      subjectStats[q.subject].correct++;
    } else {
      wrongCount++;
      subjectStats[q.subject].wrong++;
      wrongQuestionIds.push(q.id);
    }
  });

  const scorePercentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const targetExamKey = (session.target_exam as TargetExamId) || "ESA";
  const cutoffInfo = CUTOFF_SCORES[targetExamKey] || {
    targetName: session.target_exam,
    averageCutoff: 75,
  };
  const isAboveCutoff = scorePercentage >= cutoffInfo.averageCutoff;

  const toggleExplanation = (id: string) => {
    setExpandedExplanations((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Gerar Simulado de Recuperação (somente com as questões erradas)
  const handleGenerateRecoveryExam = async () => {
    if (wrongQuestionIds.length === 0) return;
    setIsGeneratingRecovery(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const recoveryQuestions = questions.filter((q) => wrongQuestionIds.includes(q.id));
      let finalSessionId = `recovery-${Date.now()}`;

      if (user) {
        const { data: newSession } = await supabase
          .from("exam_sessions")
          .insert({
            user_id: user.id,
            exam_type: "recuperacao_erros",
            target_exam: session.target_exam,
            filters: {
              recovered_from_session: session.id,
              recoveryQuestionIds: wrongQuestionIds,
              question_count: wrongQuestionIds.length,
            },
            total_questions: wrongQuestionIds.length,
            time_limit_seconds: wrongQuestionIds.length * 180,
            status: "in_progress",
          })
          .select("id")
          .single();

        if (newSession) {
          finalSessionId = newSession.id;
        }
      }

      sessionStorage.setItem(
        `exam_config_${finalSessionId}`,
        JSON.stringify({
          targetExam: session.target_exam,
          selectedSubjects: Array.from(new Set(recoveryQuestions.map((q) => q.subject))),
          questionCount: recoveryQuestions.length,
          timeLimitSeconds: recoveryQuestions.length * 180,
          difficulty: "medio",
          recoveryQuestionIds: wrongQuestionIds,
        })
      );

      router.push(`/provas/${finalSessionId}`);
    } catch (err) {
      console.error("Erro ao gerar prova de recuperação:", err);
    } finally {
      setIsGeneratingRecovery(false);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    if (filterSubject === "all") return true;
    return q.subject === filterSubject;
  });

  const optionLetters = ["A", "B", "C", "D", "E"];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hero Card com Pontuação Geral & Nota de Corte */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0A192F] border border-gray-800 p-6 sm:p-8 lg:p-10 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Círculo / Destaque de Nota */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-gray-900/90 border border-gray-800 text-center">
            <div
              className={`text-5xl sm:text-6xl font-black tracking-tight ${
                isAboveCutoff ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {scorePercentage}%
            </div>
            <div className="text-xs font-bold text-gray-400 mt-2 uppercase tracking-wider">
              Aproveitamento Geral
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {correctCount} de {totalQuestions} questões acertadas
            </div>
          </div>

          {/* Comparativo de Nota de Corte & Diagnóstico */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-md text-xs font-black uppercase tracking-wider ${
                  isAboveCutoff
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                }`}
              >
                {isAboveCutoff ? "Zona de Classificação" : "Zona de Atenção"}
              </span>
              <span className="text-xs text-gray-400">
                Edital {session.target_exam} · Nota de corte média:{" "}
                <strong className="text-white">{cutoffInfo.averageCutoff}%</strong>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isAboveCutoff
                ? "Excelente desempenho operacional, guerreiro!"
                : "Missão em andamento. Foco nos pontos de recuperação!"}
            </h1>

            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              {isAboveCutoff
                ? `Você superou a nota de corte estimada para a ${cutoffInfo.targetName}. Mantenha o ritmo de revisões e pratique simulados cronometrados com frequência.`
                : `Seu percentual ficou abaixo do corte estimado (${cutoffInfo.averageCutoff}%). Revise atentamente o gabarito comentado abaixo e gere um simulado de recuperação com os erros cometidos.`}
            </p>

            {/* Ações Imediatas */}
            <div className="pt-2 flex items-center gap-3 flex-wrap">
              {wrongCount > 0 && (
                <button
                  type="button"
                  onClick={handleGenerateRecoveryExam}
                  disabled={isGeneratingRecovery}
                  className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-xs shadow-md hover:brightness-105 transition flex items-center gap-2"
                >
                  {isGeneratingRecovery ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RotateCcw className="w-4 h-4" />
                  )}
                  <span>Gerar Simulado de Recuperação ({wrongCount} erros)</span>
                </button>
              )}

              <Link
                href="/erros"
                className="py-2.5 px-4 rounded-xl bg-gray-900 border border-gray-800 text-amber-400 hover:text-white font-bold text-xs transition flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>Ver Caderno de Erros</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Desempenho por Matéria */}
      <div className="p-6 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4">
        <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
          Desempenho por Disciplina
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(subjectStats).map(([subj, stats]) => {
            const subjPercent = Math.round((stats.correct / stats.total) * 100);
            return (
              <div
                key={subj}
                className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">
                    {SUBJECT_LABELS[subj as QuestionSubject] || subj}
                  </span>
                  <span
                    className={`font-black ${
                      subjPercent >= 70 ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {subjPercent}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-gray-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      subjPercent >= 70
                        ? "bg-emerald-500"
                        : subjPercent >= 50
                        ? "bg-amber-500"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${subjPercent}%` }}
                  />
                </div>

                <div className="text-[11px] text-gray-500 flex justify-between">
                  <span>{stats.correct} acertos</span>
                  <span>{stats.wrong} erros</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Seção do Gabarito Comentado */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              Gabarito Comentado & Resolução Detalhada
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Análise completa passo a passo de todas as questões desta prova
            </p>
          </div>

          {/* Filtro de Matérias */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              type="button"
              onClick={() => setFilterSubject("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                filterSubject === "all"
                  ? "bg-amber-500 text-gray-950 font-black"
                  : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              Todas ({questions.length})
            </button>
            {Object.keys(subjectStats).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setFilterSubject(subj)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                  filterSubject === subj
                    ? "bg-amber-500 text-gray-950 font-black"
                    : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
                }`}
              >
                {SUBJECT_LABELS[subj as QuestionSubject] || subj}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de Questões Comentadas */}
        <div className="space-y-4">
          {filteredQuestions.map((q, idx) => {
            const selected = answers[q.id];
            const isAnswered = selected !== undefined;
            const isCorrect = isAnswered && selected === q.correct_option_index;
            const isExpanded = expandedExplanations.has(q.id);

            return (
              <div
                key={q.id}
                className={`p-6 rounded-3xl border transition ${
                  isCorrect
                    ? "bg-[#0F172A] border-emerald-500/30"
                    : isAnswered
                    ? "bg-[#0F172A] border-red-500/30"
                    : "bg-[#0F172A] border-gray-800"
                }`}
              >
                {/* Header da Questão */}
                <div className="flex items-center justify-between gap-4 border-b border-gray-800/80 pb-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-white">
                      Questão {idx + 1}
                    </span>

                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-gray-900 border border-gray-800 text-amber-400">
                      {SUBJECT_LABELS[q.subject] || q.subject} · {q.topic}
                    </span>

                    <span className="text-xs text-gray-500">{q.source_exam}</span>
                  </div>

                  {/* Badge de Acerto/Erro */}
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Você Acertou</span>
                      </span>
                    ) : isAnswered ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Você Errou</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-800 text-gray-400">
                        <span>Não Respondida</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleExplanation(q.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
                      aria-label="Expandir ou recolher resolução"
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
                <div className="text-sm text-gray-100 mt-4 leading-relaxed font-medium">
                  {q.statement}
                </div>

                {/* Lista de Alternativas com Destaque de Gabarito */}
                <div className="mt-4 space-y-2">
                  {q.options.map((optText, optIdx) => {
                    const isOptionCorrect = optIdx === q.correct_option_index;
                    const isOptionSelected = selected === optIdx;

                    let optClass = "bg-gray-900/60 border-gray-800/80 text-gray-400";
                    let letterClass = "bg-gray-800 text-gray-400";

                    if (isOptionCorrect) {
                      optClass = "bg-emerald-500/15 border-emerald-500/60 text-white font-semibold";
                      letterClass = "bg-emerald-500 text-gray-950 font-black";
                    } else if (isOptionSelected && !isOptionCorrect) {
                      optClass = "bg-red-500/15 border-red-500/60 text-red-200 line-through";
                      letterClass = "bg-red-500 text-white font-bold";
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-start gap-3 transition ${optClass}`}
                      >
                        <div
                          className={`w-7 h-7 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${letterClass}`}
                        >
                          {optionLetters[optIdx]}
                        </div>
                        <div className="pt-0.5 leading-relaxed">{optText}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Caixa de Comentário e Resolução da Banca */}
                {isExpanded && (
                  <div className="mt-5 p-5 rounded-2xl bg-gray-900/90 border border-gray-800/90 space-y-2 animate-in fade-in">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Comentário & Resolução do Professor</span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                      {q.explanation}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
