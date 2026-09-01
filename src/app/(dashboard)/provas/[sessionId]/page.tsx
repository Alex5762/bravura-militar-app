"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ExamSession, QuestionWithAnswer } from "@/types";
import { INITIAL_QUESTIONS } from "@/lib/questions";
import { ExamSessionPlayer } from "@/components/exams/ExamSessionPlayer";
import { ArrowLeft, Loader2, FileCheck2, AlertCircle } from "lucide-react";

export default function SimuladoAtivoPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params?.sessionId as string;
  const supabase = createClient();

  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<QuestionWithAnswer[]>([]);
  const [initialAnswers, setInitialAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!sessionId) return;

    const fetchSessionAndQuestions = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // 1. Busca a sessão de prova no Supabase
        const { data: dbSession } = await supabase
          .from("exam_sessions")
          .select("*")
          .eq("id", sessionId)
          .maybeSingle();

        let resolvedSession: ExamSession | null = dbSession || null;

        // Se for sessão temporária salva no sessionStorage
        if (!resolvedSession) {
          const storedConfig = sessionStorage.getItem(`exam_config_${sessionId}`);
          if (storedConfig) {
            const parsed = JSON.parse(storedConfig);
            resolvedSession = {
              id: sessionId,
              user_id: user?.id || "anonymous",
              exam_type: "simulado",
              target_exam: parsed.targetExam || "ESA",
              filters: {
                subjects: parsed.selectedSubjects,
                difficulty: parsed.difficulty,
                question_count: parsed.questionCount,
              },
              total_questions: parsed.questionCount || 10,
              correct_count: 0,
              time_limit_seconds: parsed.timeLimitSeconds || 1800,
              time_spent_seconds: 0,
              score_percentage: 0,
              status: "in_progress",
              started_at: new Date().toISOString(),
            };
          }
        }

        if (!resolvedSession) {
          setSession(null);
          return;
        }

        // Se a prova já estiver finalizada, redireciona para o resultado
        if (resolvedSession.status === "completed") {
          router.push(`/provas/${sessionId}/resultado`);
          return;
        }

        // 2. Busca questões compatíveis no Supabase
        const recoveryIds = (resolvedSession.filters as any)?.recoveryQuestionIds;
        let query = supabase.from("questions").select("*");

        if (recoveryIds && Array.isArray(recoveryIds) && recoveryIds.length > 0) {
          query = query.in("id", recoveryIds);
        } else {
          query = query.limit(resolvedSession.total_questions || 10);
        }

        const { data: dbQuestions } = await query;

        let resolvedQuestions: QuestionWithAnswer[] = [];
        if (dbQuestions && dbQuestions.length > 0) {
          resolvedQuestions = dbQuestions.map((q: any) => ({
            ...q,
            options: typeof q.options === "string" ? JSON.parse(q.options) : q.options,
          }));
        } else {
          // Fallback para as questões iniciais
          if (recoveryIds && Array.isArray(recoveryIds) && recoveryIds.length > 0) {
            resolvedQuestions = INITIAL_QUESTIONS.filter((q) =>
              recoveryIds.includes(q.id)
            );
          } else {
            resolvedQuestions = INITIAL_QUESTIONS.slice(
              0,
              resolvedSession.total_questions || INITIAL_QUESTIONS.length
            );
          }
        }

        // 3. Busca respostas já registradas nesta sessão
        let answersMap: Record<string, number> = {};
        if (user) {
          const { data: dbAnswers } = await supabase
            .from("exam_answers")
            .select("question_id, selected_option")
            .eq("session_id", sessionId);

          if (dbAnswers) {
            dbAnswers.forEach((a: any) => {
              answersMap[a.question_id] = a.selected_option;
            });
          }
        }

        setSession(resolvedSession);
        setQuestions(resolvedQuestions);
        setInitialAnswers(answersMap);
      } catch (err) {
        console.error("Erro ao carregar sessão de simulado:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSessionAndQuestions();
  }, [sessionId, router]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-medium">Carregando caderno de questões da prova...</span>
      </div>
    );
  }

  if (!session || questions.length === 0) {
    return (
      <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto mt-12 animate-in fade-in">
        <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 text-amber-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Simulado não encontrado</h2>
        <p className="text-xs text-gray-400 leading-relaxed">
          A sessão de prova solicitada não foi localizada ou já foi encerrada.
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
      <ExamSessionPlayer
        session={session}
        questions={questions}
        initialAnswers={initialAnswers}
      />
    </div>
  );
}
