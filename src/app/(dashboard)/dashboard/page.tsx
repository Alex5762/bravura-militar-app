"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { TARGET_EXAMS, getInitials } from "@/lib/utils";
import { INITIAL_COURSES } from "@/lib/courses";
import { TargetExamId, UserProfile, UserStats, CourseWithProgress } from "@/types";
import { OverviewCards } from "@/components/dashboard/OverviewCards";
import { SubjectProgressBars } from "@/components/dashboard/SubjectProgressBars";
import { CourseCard } from "@/components/courses/CourseCard";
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
  PlayCircle,
  Shield,
  Layers,
} from "lucide-react";

export default function DashboardPage() {
  const supabase = createClient();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [targetExam, setTargetExam] = useState<TargetExamId>("ESA");
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [courses, setCourses] = useState<CourseWithProgress[]>(INITIAL_COURSES);
  const [recentLesson, setRecentLesson] = useState<{
    course: CourseWithProgress;
    lessonId: string;
    lessonTitle: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedExam = localStorage.getItem("bravura_target_exam") as TargetExamId | null;
    if (savedExam) {
      setTargetExam(savedExam);
    }

    const fetchDashboardData = async () => {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();

        if (authUser) {
          // 1. Busca perfil no banco
          const { data: dbProfile } = await supabase
            .from("users")
            .select("name, email, target_exam, role, avatar_url")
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
            name:
              dbProfile?.name ||
              authUser.user_metadata?.name ||
              authUser.email?.split("@")[0] ||
              "Aluno",
            role: dbProfile?.role || "student",
            target_exam: resolvedExam,
            avatar_url: dbProfile?.avatar_url,
          });

          // 2. Busca estatísticas em public.user_stats
          const { data: dbStats } = await supabase
            .from("user_stats")
            .select("*")
            .eq("user_id", authUser.id)
            .maybeSingle();

          if (dbStats) {
            setUserStats(dbStats);
          } else {
            // Stats padrão
            setUserStats({
              user_id: authUser.id,
              total_questions_answered: 0,
              total_correct: 0,
              total_study_seconds: 0,
              total_essays_evaluated: 0,
              avg_essay_score: 0,
              subjects_breakdown: {},
              last_activity_at: null,
              updated_at: new Date().toISOString(),
            });
          }

          // 3. Busca progresso nas aulas para identificar última aula e percentual
          const { data: progressData } = await supabase
            .from("user_progress")
            .select("lesson_id, completed, notes, last_accessed_at")
            .eq("user_id", authUser.id)
            .order("last_accessed_at", { ascending: false });

          const completedSet = new Set<string>();
          if (progressData) {
            progressData.forEach((p) => {
              if (p.completed) completedSet.add(p.lesson_id);
            });
          }

          // Mapeia cursos com progresso
          const mappedCourses: CourseWithProgress[] = INITIAL_COURSES.map((c) => {
            let count = 0;
            if (c.modules) {
              c.modules.forEach((m) => {
                m.lessons.forEach((l) => {
                  if (completedSet.has(l.id)) count++;
                });
              });
            }
            return {
              ...c,
              completed_lessons_count: count,
            };
          });

          setCourses(mappedCourses);

          // Identifica curso e aula para "Continuar Estudos"
          const targetCourse =
            mappedCourses.find((c) => c.target_exam === resolvedExam) || mappedCourses[0];

          if (targetCourse && targetCourse.modules?.[0]?.lessons?.[0]) {
            const firstIncomplete =
              targetCourse.modules[0].lessons.find((l) => !completedSet.has(l.id)) ||
              targetCourse.modules[0].lessons[0];

            setRecentLesson({
              course: targetCourse,
              lessonId: firstIncomplete.id,
              lessonTitle: firstIncomplete.title,
            });
          }
        }
      } catch (err) {
        console.error("Erro ao carregar dados do dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const examInfo = TARGET_EXAMS.find((e) => e.id === targetExam) || TARGET_EXAMS[0];
  const targetExamCourses = courses.filter((c) => c.target_exam === targetExam);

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

      {/* Grid de Métricas Rápidas (OverviewCards com user_stats) */}
      <OverviewCards stats={userStats} />

      {/* Card "Continuar Estudando" */}
      {recentLesson && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0F172A] to-gray-900 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-lg shadow-amber-500/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-gray-950 flex items-center justify-center shrink-0 shadow-md">
              <PlayCircle className="w-6 h-6 fill-gray-950 text-amber-500" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                Continuar de onde você parou
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">
                {recentLesson.lessonTitle}
              </h3>
              <p className="text-xs text-gray-400">
                Trilha: {recentLesson.course.name}
              </p>
            </div>
          </div>

          <Link
            href={`/cursos/${recentLesson.course.slug}/aula/${recentLesson.lessonId}`}
            className="py-3 px-5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-xs shadow-md hover:brightness-105 transition flex items-center justify-center gap-2 shrink-0"
          >
            <span>Retomar Videoaula</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Trilhas em Foco para o Concurso-Alvo */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              Trilhas Recomendadas para o Edital {examInfo.shortName}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Cursos estruturados com teoria essencial e resolução de questões de banca
            </p>
          </div>

          <Link
            href="/cursos"
            className="text-xs font-bold text-amber-400 hover:text-amber-300 transition flex items-center gap-1"
          >
            <span>Ver Catálogo Completo</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {targetExamCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>

      {/* Seção Inferior: Desempenho por Matéria & Central de Treinamento */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico / Barras de Desempenho */}
        <div className="lg:col-span-1">
          <SubjectProgressBars breakdown={userStats?.subjects_breakdown} />
        </div>

        {/* Central de Treinamento */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              Central de Treinamento & Prática
            </h2>
            <span className="text-xs text-gray-400">
              Acesse as ferramentas de alta performance
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Card Simulados */}
            <Link
              href="/provas"
              className="group p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3 group-hover:scale-105 transition">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition">
                  Provas & Simulados
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Treine com questões comentadas das bancas militares e simulados cronometrados.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
                <span>Gerar Simulado</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </Link>

            {/* Card IA Assistente */}
            <Link
              href="/ia"
              className="group p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-105 transition">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition">
                  IA Assistente 24/7
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Tira-dúvidas inteligente, resolução de cálculos passo a passo e mnemônicos.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
                <span>Abrir Assistente</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </Link>

            {/* Card Redação */}
            <Link
              href="/redacao"
              className="group p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-105 transition">
                  <FileEdit className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition">
                  Oficina de Redação
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Envie redações na folha oficial e receba a correção por competências em 10 segundos.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
                <span>Escrever Redação</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </Link>

            {/* Card Centro TAF */}
            <Link
              href="/taf"
              className="group p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:bg-gray-900/60 transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-3 group-hover:scale-105 transition">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition">
                  Centro TAF (Físico)
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Planilha de periodização de 12 semanas para barra, flexão, abdominal e corrida.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-bold text-amber-400">
                <span>Registrar Treino</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
