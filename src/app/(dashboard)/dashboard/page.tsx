"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { TARGET_EXAMS } from "@/lib/utils";
import { TargetExamId, UserProfile } from "@/types";
import {
  BookOpen,
  FileCheck2,
  BrainCircuit,
  FileEdit,
  Activity,
  Flame,
  Clock,
  Target,
  ArrowRight,
  Sparkles,
  Award,
  ChevronRight,
} from "lucide-react";

export default function DashboardPage() {
  const supabase = createClient();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [targetExam, setTargetExam] = useState<TargetExamId>("ESA");

  useEffect(() => {
    const savedExam = localStorage.getItem("bravura_target_exam") as TargetExamId | null;
    if (savedExam) {
      setTargetExam(savedExam);
    }

    const fetchUser = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (authUser) {
        // Busca do banco
        const { data: dbProfile } = await supabase
          .from("users")
          .select("name, target_exam")
          .eq("id", authUser.id)
          .maybeSingle();

        const resolvedExam =
          (dbProfile?.target_exam as TargetExamId) ||
          (authUser.user_metadata?.target_exam as TargetExamId) ||
          savedExam ||
          "ESA";

        setTargetExam(resolvedExam);

        setUser({
          id: authUser.id,
          email: authUser.email || "",
          name: dbProfile?.name || authUser.user_metadata?.name || authUser.email?.split("@")[0] || "Aluno",
          role: "student",
          target_exam: resolvedExam,
        });
      }
    };

    fetchUser();
  }, []);

  const examInfo = TARGET_EXAMS.find((e) => e.id === targetExam) || TARGET_EXAMS[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Banner de Boas-Vindas & Motivação */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0A192F] border border-gray-800 p-6 sm:p-8 shadow-xl">
        {/* Glow dourado */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Preparação Ativa · Edital {examInfo.shortName}</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              Pronto para o combate,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-500">
                {user?.name?.split(" ")[0] || "Guerreiro"}
              </span>
              ?
            </h1>
            
            <p className="text-sm sm:text-base text-gray-400 mt-2 leading-relaxed">
              &ldquo;A disciplina é a mãe do sucesso e a alma de toda vitória militar.&rdquo; Continue sua meta diária de estudos e questões.
            </p>
          </div>

          {/* Card do Concurso Foco */}
          <div className="shrink-0 p-4 rounded-2xl bg-gray-900/90 border border-gray-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500 text-gray-950 font-black text-base flex items-center justify-center shadow-md">
              {examInfo.shortName.substring(0, 3).toUpperCase()}
            </div>
            <div>
              <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                Concurso Foco
              </div>
              <div className="text-sm font-bold text-white">
                {examInfo.name}
              </div>
              <div className="text-xs text-gray-400">
                {examInfo.organization}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Métricas Rápidas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-medium">Ofensiva</div>
            <div className="text-xl sm:text-2xl font-black text-white">
              1 <span className="text-xs font-normal text-gray-400">dia</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-medium">Questões Feitas</div>
            <div className="text-xl sm:text-2xl font-black text-white">
              0 <span className="text-xs font-normal text-gray-400">questões</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-medium">Tempo Líquido</div>
            <div className="text-xl sm:text-2xl font-black text-white">
              0 <span className="text-xs font-normal text-gray-400">min</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-medium">Aproveitamento</div>
            <div className="text-xl sm:text-2xl font-black text-white">
              100%
            </div>
          </div>
        </div>
      </div>

      {/* Seção de Ações Rápidas do Aluno */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            Central de Treinamento
          </h2>
          <span className="text-xs text-gray-400">
            Selecione uma área para estudar
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Card Cursos */}
          <Link
            href="/cursos"
            className="group p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-105 transition">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                Trilhas e Videoaulas
              </h3>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Acesse as aulas estruturadas por edital com teoria essencial e prática obrigatória.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
              <span>Continuar Trilha</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* Card Simulados */}
          <Link
            href="/provas"
            className="group p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-105 transition">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                Provas & Simulados
              </h3>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Treine com questões comentadas das bancas e simulados cronometrados em tempo real.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
              <span>Gerar Simulado</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* Card IA Assistente */}
          <Link
            href="/ia"
            className="group p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-105 transition">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                IA Assistente 24/7
              </h3>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Tira-dúvidas inteligente, resolução de cálculos passo a passo e recomendações.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
              <span>Abrir Assistente</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* Card Redação */}
          <Link
            href="/redacao"
            className="group p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-105 transition">
                <FileEdit className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                Oficina de Redação
              </h3>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Envie redações na folha oficial e receba a correção por competências em 10 segundos.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
              <span>Escrever Redação</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* Card Centro TAF */}
          <Link
            href="/taf"
            className="group p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-4 group-hover:scale-105 transition">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                Centro TAF (Físico)
              </h3>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Planilha de periodização de 12 semanas para barra, flexão, abdominal e corrida.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
              <span>Registrar Treino</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* Card Raio-X */}
          <Link
            href="/desempenho"
            className="group p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-4 group-hover:scale-105 transition">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                Raio-X & Desempenho
              </h3>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Incidência estatística dos temas mais cobrados e evolução detalhada do aluno.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
              <span>Ver Estatísticas</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
