"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { QuestionWithAnswer, ExamSession } from "@/types";
import { formatDuration } from "@/lib/utils";
import { SUBJECT_LABELS } from "@/lib/questions";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  AlertCircle,
  Shield,
  FileCheck2,
  Sparkles,
  Loader2,
  HelpCircle,
} from "lucide-react";

interface ExamSessionPlayerProps {
  session: ExamSession;
  questions: QuestionWithAnswer[];
  initialAnswers?: Record<string, number>;
}

export function ExamSessionPlayer({
  session,
  questions: initialQuestions,
  initialAnswers = {},
}: ExamSessionPlayerProps) {
  const router = useRouter();
  const supabase = createClient();

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [questions, setQuestions] = useState<QuestionWithAnswer[]>(initialQuestions);
  const [answers, setAnswers] = useState<Record<string, number>>(initialAnswers);
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState<number>(() => {
    if (session.time_limit_seconds > 0) {
      const saved = localStorage.getItem(`exam_timer_${session.id}`);
      return saved ? parseInt(saved, 10) : session.time_limit_seconds;
    }
    return 0;
  });
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex] || questions[0];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;

  // 1. Persistência do Cronômetro Regressivo
  useEffect(() => {
    if (session.time_limit_seconds <= 0) {
      // Treino livre: cronômetro progressivo
      const interval = setInterval(() => {
        setTimeSpent((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinalizeExam(true); // Auto-submissão por tempo esgotado
          return 0;
        }
        const nextTime = prev - 1;
        localStorage.setItem(`exam_timer_${session.id}`, nextTime.toString());
        return nextTime;
      });
      setTimeSpent((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [session.id, session.time_limit_seconds]);

  // 2. Seleção de Alternativa com Persistência Imediata
  const handleSelectOption = async (optionIndex: number) => {
    const questionId = currentQuestion.id;
    const isCorrect = optionIndex === currentQuestion.correct_option_index;

    // Atualiza estado local imediatamente
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));

    // Sincroniza assincronamente com o banco
    try {
      setSaveStatus("Salvando...");
      const { error } = await supabase.from("exam_answers").upsert({
        session_id: session.id,
        question_id: questionId,
        selected_option: optionIndex,
        is_correct: isCorrect,
        time_spent_seconds: Math.floor(timeSpent / totalQuestions),
      });

      if (error) {
        console.error("Erro ao salvar resposta no banco:", error);
        setSaveStatus("Erro ao salvar");
        setTimeout(() => setSaveStatus(null), 3000);
      } else {
        setSaveStatus("Salvo");
        setTimeout(() => setSaveStatus(null), 1500);
      }
    } catch (err) {
      console.error("Erro na mutação de resposta:", err);
      setSaveStatus("Erro de conexão");
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  // 3. Marcação para Revisão
  const toggleMarkForReview = () => {
    setMarkedForReview((prev) => {
      const next = new Set(prev);
      if (next.has(currentIndex)) {
        next.delete(currentIndex);
      } else {
        next.add(currentIndex);
      }
      return next;
    });
  };

  // 4. Finalização da Prova
  const handleFinalizeExam = async (isTimeout = false) => {
    setIsSubmitting(true);
    try {
      let correctCount = 0;
      questions.forEach((q) => {
        const selected = answers[q.id];
        if (selected !== undefined && selected === q.correct_option_index) {
          correctCount++;
        }
      });

      const scorePercentage = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
      const totalTimeSpent =
        session.time_limit_seconds > 0
          ? session.time_limit_seconds - timeRemaining
          : timeSpent;

      // Atualiza a sessão no Supabase
      const { error } = await supabase
        .from("exam_sessions")
        .update({
          correct_count: correctCount,
          score_percentage: Number(scorePercentage.toFixed(1)),
          time_spent_seconds: totalTimeSpent,
          status: "completed",
          finished_at: new Date().toISOString(),
        })
        .eq("id", session.id);

      if (error) {
        console.error("Erro ao finalizar sessão no banco:", error);
      }

      // Salva snapshot no sessionStorage para visualização de resultado instantânea
      sessionStorage.setItem(
        `exam_result_${session.id}`,
        JSON.stringify({
          session: {
            ...session,
            correct_count: correctCount,
            score_percentage: Number(scorePercentage.toFixed(1)),
            time_spent_seconds: totalTimeSpent,
            status: "completed",
            finished_at: new Date().toISOString(),
          },
          questions,
          answers,
        })
      );

      localStorage.removeItem(`exam_timer_${session.id}`);
      router.push(`/provas/${session.id}/resultado`);
    } catch (err) {
      console.error("Erro ao submeter prova:", err);
      router.push(`/provas/${session.id}/resultado`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 5. Suporte a Atalhos de Teclado (1-5, A-E, Setas, M, Enter)
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Ignora se estiver digitando em input/textarea
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      const key = e.key.toUpperCase();

      // Alternativas: 1-5 ou A-E
      const optionMap: Record<string, number> = {
        "1": 0,
        "2": 1,
        "3": 2,
        "4": 3,
        "5": 4,
        A: 0,
        B: 1,
        C: 2,
        D: 3,
        E: 4,
      };

      if (optionMap[key] !== undefined && currentQuestion.options[optionMap[key]]) {
        e.preventDefault();
        handleSelectOption(optionMap[key]);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (currentIndex < totalQuestions - 1) setCurrentIndex((prev) => prev + 1);
      } else if (key === "M") {
        e.preventDefault();
        toggleMarkForReview();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (currentIndex < totalQuestions - 1) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          setShowSubmitModal(true);
        }
      }
    },
    [currentIndex, totalQuestions, currentQuestion, answers]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const selectedOptionForCurrent = answers[currentQuestion.id];
  const optionLetters = ["A", "B", "C", "D", "E"];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Bar Fixa do Simulado: Timer, Progresso e Ações */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#0F172A] border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-20 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Simulado Edital {session.target_exam}
              </span>
              {saveStatus && (
                <span className="text-[10px] text-emerald-400 font-semibold animate-pulse">
                  · {saveStatus}
                </span>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-extrabold text-white">
              Questão {currentIndex + 1} de {totalQuestions}
            </h2>
          </div>
        </div>

        {/* Cronômetro e Botão de Finalizar */}
        <div className="flex items-center gap-4 justify-between md:justify-end">
          {session.time_limit_seconds > 0 ? (
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl border font-mono text-sm font-black tracking-wider ${
                timeRemaining <= 300
                  ? "bg-red-500/10 border-red-500/40 text-red-400 animate-pulse"
                  : "bg-gray-900 border-gray-800 text-white"
              }`}
            >
              <Clock className="w-4 h-4 text-amber-400" />
              <span>{formatDuration(timeRemaining)}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gray-900 border border-gray-800 font-mono text-sm font-bold text-gray-300">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>{formatDuration(timeSpent)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-xs shadow-md hover:brightness-105 transition"
          >
            Finalizar Simulado
          </button>
        </div>
      </div>

      {/* Layout Principal: Questão à Esquerda + Mapa de Navegação à Direita */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Card Principal da Questão */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-gray-800 shadow-xl space-y-6">
            {/* Metadados da Questão */}
            <div className="flex items-center justify-between gap-4 flex-wrap border-b border-gray-800/80 pb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  {SUBJECT_LABELS[currentQuestion.subject] || currentQuestion.subject}
                </span>
                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-900 border border-gray-800 text-gray-300">
                  {currentQuestion.topic}
                </span>
                <span className="text-xs text-gray-500">
                  Fonte: {currentQuestion.source_exam}
                </span>
              </div>

              {/* Botão de Marcar para Revisão */}
              <button
                type="button"
                onClick={toggleMarkForReview}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  markedForReview.has(currentIndex)
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>
                  {markedForReview.has(currentIndex) ? "Marcada p/ Revisão" : "Marcar p/ Revisão [M]"}
                </span>
              </button>
            </div>

            {/* Enunciado */}
            <div className="text-sm sm:text-base text-gray-100 font-medium leading-relaxed">
              {currentQuestion.statement}
            </div>

            {/* Alternativas */}
            <div className="space-y-3">
              {currentQuestion.options.map((optionText, idx) => {
                const isSelected = selectedOptionForCurrent === idx;
                const letter = optionLetters[idx] || `${idx + 1}`;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full p-4 rounded-2xl border text-left flex items-start gap-4 transition-all duration-150 ${
                      isSelected
                        ? "bg-gradient-to-r from-amber-500/15 to-transparent border-amber-500 text-white shadow-md shadow-amber-500/5 font-semibold"
                        : "bg-gray-900/60 border-gray-800/90 text-gray-300 hover:border-gray-700 hover:bg-gray-900"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 transition ${
                        isSelected
                          ? "bg-amber-500 text-gray-950 font-black"
                          : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {letter}
                    </div>
                    <div className="text-xs sm:text-sm pt-1 leading-relaxed">
                      {optionText}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Barra de Navegação Inferior: Anterior / Próxima / Atalhos */}
          <div className="p-4 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="py-2.5 px-4 rounded-xl bg-gray-900 border border-gray-800 text-gray-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed font-bold text-xs flex items-center gap-1.5 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Anterior [←]</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-[11px] text-gray-500">
              <span>Atalhos:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-400 font-mono text-[10px]">1-5</kbd>
              <span>ou</span>
              <kbd className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-400 font-mono text-[10px]">A-E</kbd>
              <span>seleciona</span>
              <kbd className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-400 font-mono text-[10px]">Enter</kbd>
              <span>avança</span>
            </div>

            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                className="py-2.5 px-5 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 text-white font-bold text-xs flex items-center gap-1.5 transition hover:bg-gray-800"
              >
                <span>Próxima [→]</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="py-2.5 px-5 rounded-xl bg-amber-500 text-gray-950 font-black text-xs flex items-center gap-1.5 hover:brightness-105 transition"
              >
                <span>Finalizar [Enter]</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sidebar Lateral: Grade de Questões */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-5 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Mapa da Prova
              </h3>
              <span className="text-xs font-semibold text-amber-400">
                {answeredCount}/{totalQuestions}
              </span>
            </div>

            {/* Legenda */}
            <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-400 border-b border-gray-800/80 pb-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Respondida</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Revisão</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-gray-700" />
                <span>Pendente</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full ring-2 ring-amber-400 bg-transparent" />
                <span>Atual</span>
              </div>
            </div>

            {/* Grade de Botões das Questões */}
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isMarked = markedForReview.has(idx);
                const isCurrent = currentIndex === idx;

                let btnClass = "bg-gray-900 border-gray-800 text-gray-400";
                if (isAnswered) {
                  btnClass = "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold";
                }
                if (isMarked) {
                  btnClass = "bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold";
                }
                if (isCurrent) {
                  btnClass += " ring-2 ring-amber-400 font-black text-white";
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-xl text-xs border flex items-center justify-center transition ${btnClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Confirmação de Envio */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-gray-800 shadow-2xl space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <FileCheck2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg sm:text-xl font-bold text-white">
                Deseja finalizar o simulado?
              </h3>
              <p className="text-xs text-gray-400">
                Você respondeu <strong className="text-amber-400">{answeredCount}</strong> de{" "}
                <strong>{totalQuestions}</strong> questões.
                {totalQuestions - answeredCount > 0 && (
                  <span className="block text-red-400 mt-1 font-semibold">
                    Atenção: Existem {totalQuestions - answeredCount} questão(ões) sem resposta!
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl bg-gray-900 border border-gray-800 text-gray-300 font-bold text-xs hover:text-white transition"
              >
                Voltar à Prova
              </button>
              <button
                type="button"
                onClick={() => handleFinalizeExam(false)}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-xs hover:brightness-105 transition flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>Confirmar e Corrigir</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
