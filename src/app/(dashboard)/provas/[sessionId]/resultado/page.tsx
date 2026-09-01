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

        if (!user) {
          setSession(null);
          setLoading(false);
          return;
        }

        // 1. Busca a sessão oficial finalizada no banco
        const { data: dbSession, error: sessionError } = await supabase
          .from("exam_sessions")
          .select("*")
          .eq("id", sessionId)
          .maybeSingle();

        if (sessionError || !dbSession) {
          console.error("Sessão não encontrada:", sessionError);
          setSession(null);
          setLoading(false);
          return;
        }

        // 2. Busca questões com gabarito oficial e resoluções comentadas via RPC
        const { data: reviewQuestions, error: rpcError } = await supabase.rpc(
          "get_completed_exam_review_rpc",
          { p_session_id: sessionId }
        );

        if (rpcError || !reviewQuestions || reviewQuestions.length === 0) {
          console.error("Erro ao carregar gabarito oficial via RPC:", rpcError);
          setSession(null);
          setLoading(false);
          return;
        }

        const answersMap: Record<string, number> = {};
        const parsedQuestions: QuestionWithAnswer[] = reviewQuestions.map((q: any) => {
          if (q.selected_option !== null && q.selected_option !== undefined) {
            answersMap[q.id] = q.selected_option;
          }
          return {
            ...q,
            options: typeof q.options === "string" ? JSON.parse(q.options) : q.options,
          };
        });

        setSession(dbSession);
        setQuestions(parsedQuestions);
        setAnswers(answersMap);
      } catch (err) {
        console.error("Erro inesperado ao carregar resultado oficial do simulado:", err);
        setSession(null);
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
