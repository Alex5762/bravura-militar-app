"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ExamSession, QuestionWithAnswer } from "@/types";
import { INITIAL_QUESTIONS } from "@/lib/questions";
import { ExamResultView } from "@/components/exams/ExamResultView";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";

export default function ResultadoSimuladoPage() {
  const params = useParams();
  const sessionId = params?.sessionId as string;
  const supabase = createClient();

  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<QuestionWithAnswer[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!sessionId) return;

    const fetchResultData = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // 1. Tenta recuperar snapshot do sessionStorage para renderização imediata
        const storedResult = sessionStorage.getItem(`exam_result_${sessionId}`);
        if (storedResult) {
          const parsed = JSON.parse(storedResult);
          setSession(parsed.session);
          setQuestions(parsed.questions);
          setAnswers(parsed.answers || {});
          setLoading(false);
          return;
        }

        // 2. Se não estiver no cache da sessão, busca no banco
        const { data: dbSession } = await supabase
          .from("exam_sessions")
          .select("*")
          .eq("id", sessionId)
          .maybeSingle();

        if (!dbSession) {
          setSession(null);
          return;
        }

        // Busca respostas registradas
        const { data: dbAnswers } = await supabase
          .from("exam_answers")
          .select("*")
          .eq("session_id", sessionId);

        const answersMap: Record<string, number> = {};
        if (dbAnswers) {
          dbAnswers.forEach((a: any) => {
            answersMap[a.question_id] = a.selected_option;
          });
        }

        // Busca questões
        const { data: dbQuestions } = await supabase
          .from("questions")
          .select("*")
          .limit(dbSession.total_questions || 10);

        let resolvedQuestions: QuestionWithAnswer[] = [];
        if (dbQuestions && dbQuestions.length > 0) {
          resolvedQuestions = dbQuestions.map((q: any) => ({
            ...q,
            options: typeof q.options === "string" ? JSON.parse(q.options) : q.options,
          }));
        } else {
          resolvedQuestions = INITIAL_QUESTIONS.slice(0, dbSession.total_questions || 10);
        }

        setSession(dbSession);
        setQuestions(resolvedQuestions);
        setAnswers(answersMap);
      } catch (err) {
        console.error("Erro ao carregar resultado do simulado:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResultData();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-medium">Calculando pontuação e gerando gabarito...</span>
      </div>
    );
  }

  if (!session || questions.length === 0) {
    return (
      <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto mt-12 animate-in fade-in">
        <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 text-amber-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Resultado não encontrado</h2>
        <p className="text-xs text-gray-400 leading-relaxed">
          O gabarito desta prova não foi localizado ou a sessão não foi concluída.
        </p>
        <Link
          href="/provas"
          className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-amber-500 text-gray-950 font-bold text-xs hover:brightness-105 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Hub de Provas</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-6">
        <Link
          href="/provas"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-amber-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Hub de Provas</span>
        </Link>
      </div>

      <ExamResultView
        session={session}
        questions={questions}
        answers={answers}
      />
    </div>
  );
}
