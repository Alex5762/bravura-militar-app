"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ExamSession, ActiveExamQuestion } from "@/types";
import { ExamSessionPlayer } from "@/components/exams/ExamSessionPlayer";
import { ArrowLeft, Loader2, FileCheck2, AlertCircle } from "lucide-react";

export default function SimuladoAtivoPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params?.sessionId as string;
  const supabase = createClient();

  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<ActiveExamQuestion[]>([]);
  const [initialAnswers, setInitialAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!sessionId) return;

    const fetchSessionAndQuestions = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push("/login");
          return;
        }

        // 1. Busca a sessão oficial de prova no Supabase
        const { data: dbSession, error: sessionError } = await supabase
          .from("exam_sessions")
          .select("*")
          .eq("id", sessionId)
          .maybeSingle();

        if (sessionError || !dbSession) {
          console.error("Sessão não encontrada ou erro de autorização:", sessionError);
          setSession(null);
          setLoading(false);
          return;
        }

        // Se a prova já estiver finalizada, redireciona para o resultado oficial
        if (dbSession.status === "completed") {
          router.push(`/provas/${sessionId}/resultado`);
          return;
        }

        // 2. Busca questões sanitizadas via RPC server-side (sem gabarito e sem explicação)
        const { data: rpcQuestions, error: rpcError } = await supabase.rpc(
          "get_active_exam_questions_rpc",
          { p_session_id: sessionId }
        );

        if (rpcError || !rpcQuestions || rpcQuestions.length === 0) {
          console.error("Erro ao carregar caderno sanitizado da prova:", rpcError);
          setSession(null);
          setLoading(false);
          return;
        }

        const resolvedQuestions: ActiveExamQuestion[] = rpcQuestions.map((q: any) => ({
          ...q,
          options: typeof q.options === "string" ? JSON.parse(q.options) : q.options,
        }));

        // 3. Monta mapa de respostas anteriores
        const answersMap: Record<string, number> = {};
        resolvedQuestions.forEach((q) => {
          if (q.selected_option !== null && q.selected_option !== undefined) {
            answersMap[q.id] = q.selected_option;
          }
        });

        setSession(dbSession);
        setQuestions(resolvedQuestions as any);
        setInitialAnswers(answersMap);
      } catch (err) {
        console.error("Erro inesperado ao carregar sessão de simulado:", err);
        setSession(null);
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
