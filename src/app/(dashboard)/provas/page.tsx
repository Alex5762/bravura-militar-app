"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ExamSession, TargetExamId } from "@/types";
import { TARGET_EXAMS, formatDuration } from "@/lib/utils";
import { ExamConfigurator } from "@/components/exams/ExamConfigurator";
import {
  FileCheck2,
  Clock,
  Award,
  Sparkles,
  BookOpen,
  BrainCircuit,
  Plus,
  Play,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  Loader2,
  SlidersHorizontal,
  Flame,
} from "lucide-react";

export default function ProvasHubPage() {
  const supabase = createClient();
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [targetExam, setTargetExam] = useState<TargetExamId>("ESA");
  const [showConfigurator, setShowConfigurator] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedExam = localStorage.getItem("bravura_target_exam") as TargetExamId | null;
    if (savedExam) setTargetExam(savedExam);

    const fetchSessions = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data: dbSessions, error } = await supabase
            .from("exam_sessions")
            .select("*")
            .eq("user_id", user.id)
            .order("started_at", { ascending: false });

          if (dbSessions && !error) {
            setSessions(dbSessions);
          }
        }
      } catch (err) {
        console.error("Erro ao carregar histórico de provas:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const examInfo = TARGET_EXAMS.find((e) => e.id === targetExam) || TARGET_EXAMS[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header do Hub de Provas & Simulados */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0A192F] border border-gray-800 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simuladores com Cronômetro & Bancas Reais</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              Provas & Simulados Militares
            </h1>

            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              Treine com questões comentadas, resoluções passo a passo e cronômetro oficial do seu edital. Identifique erros no Caderno Inteligente e revise por Flashcards.
            </p>
          </div>

          {/* Botão de Ação: Gerar Simulado */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShowConfigurator(true)}
              className="py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-black text-xs shadow-lg shadow-amber-500/10 hover:brightness-105 transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Gerar Novo Simulado</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal / Painel do Configurador */}
      {showConfigurator && (
        <div className="animate-in fade-in duration-200">
          <ExamConfigurator
            initialTargetExam={targetExam}
            onClose={() => setShowConfigurator(false)}
          />
        </div>
      )}

      {/* Atalhos Rápidos da Trilha de Prática (Simulado / Caderno de Erros / Flashcards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card Caderno de Erros */}
        <Link
          href="/erros"
          className="group p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/40 transition duration-200 flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-3 group-hover:scale-105 transition">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition">
              Caderno de Erros Inteligente
            </h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Questões que você errou catalogadas com 1 clique para gerar simulados de recuperação.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
            <span>Abrir Caderno de Erros</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        {/* Card Flashcards SRS */}
        <Link
          href="/flashcards"
          className="group p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/40 transition duration-200 flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-105 transition">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition">
              Flashcards SRS (Modo Anki)
            </h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Memorização ativa de fórmulas e regras gramaticais com algoritmo de repetição espaçada.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
            <span>Revisar Decks</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        {/* Card Prova Oficial do Edital */}
        <div
          onClick={() => setShowConfigurator(true)}
          className="group p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/40 cursor-pointer transition duration-200 flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3 group-hover:scale-105 transition">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition">
              Simulado Geral Edital {examInfo.shortName}
            </h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Configuração rápida com peso oficial das disciplinas e tempo cronometrado da banca.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
            <span>Iniciar Agora</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </div>
      </div>

      {/* Histórico de Simulados Realizados */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              Histórico de Simulados
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Suas tentativas anteriores, pontuações e gabaritos comentados
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-gray-500">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            <span className="text-sm font-medium">Carregando histórico de simulados...</span>
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 text-gray-500 flex items-center justify-center mx-auto">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Nenhum simulado realizado ainda</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Gere seu primeiro simulado personalizado para testar seus conhecimentos e preencher seu diagnóstico de desempenho.
            </p>
            <button
              type="button"
              onClick={() => setShowConfigurator(true)}
              className="py-2.5 px-5 rounded-xl bg-amber-500 text-gray-950 font-bold text-xs hover:brightness-105 transition"
            >
              Criar Meu Primeiro Simulado
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sessions.map((sess) => {
              const isCompleted = sess.status === "completed";
              const score = sess.score_percentage || 0;

              return (
                <div
                  key={sess.id}
                  className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-gray-700 transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-gray-900 border border-gray-800 text-amber-400">
                        Edital {sess.target_exam} · {sess.exam_type}
                      </span>
                      <span className="text-[11px] text-gray-500">
                        {new Date(sess.started_at).toLocaleDateString("pt-BR")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <h4 className="text-sm font-bold text-white">
                        Simulado com {sess.total_questions} questões
                      </h4>
                      {isCompleted && (
                        <span
                          className={`text-sm font-black ${
                            score >= 75 ? "text-emerald-400" : "text-amber-400"
                          }`}
                        >
                          {score}%
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-gray-400 pt-1">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{sess.correct_count} acertos</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{formatDuration(sess.time_spent_seconds)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-800/80 flex items-center justify-end gap-2">
                    {isCompleted ? (
                      <Link
                        href={`/provas/${sess.id}/resultado`}
                        className="py-2 px-4 rounded-xl bg-gray-900 border border-gray-800 text-amber-400 hover:text-white text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <span>Ver Gabarito Comentado</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <Link
                        href={`/provas/${sess.id}`}
                        className="py-2 px-4 rounded-xl bg-amber-500 text-gray-950 text-xs font-bold hover:brightness-105 transition flex items-center gap-1.5"
                      >
                        <span>Continuar Simulado</span>
                        <Play className="w-3.5 h-3.5 fill-gray-950" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
