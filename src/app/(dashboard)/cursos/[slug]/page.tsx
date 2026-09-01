"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { INITIAL_COURSES } from "@/lib/courses";
import { CourseWithProgress, ModuleWithLessons, LessonWithProgress } from "@/types";
import { ModuleAccordion } from "@/components/courses/ModuleAccordion";
import { ProgressTracker } from "@/components/courses/ProgressTracker";
import { getCategoryLabel, getCategoryBadgeClass, formatDuration, formatStudyTime, TARGET_EXAMS } from "@/lib/utils";
import {
  ArrowLeft,
  PlayCircle,
  BookOpen,
  Clock,
  Shield,
  Award,
  CheckCircle2,
  Sparkles,
  Loader2,
} from "lucide-react";

export default function CursoDetalhesPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const supabase = createClient();

  const [course, setCourse] = useState<CourseWithProgress | null>(null);
  const [modules, setModules] = useState<ModuleWithLessons[]>([]);
  const [loading, setLoading] = useState(true);
  const [firstIncompleteLesson, setFirstIncompleteLesson] = useState<LessonWithProgress | null>(null);

  useEffect(() => {
    if (!slug) return;

    const fetchCourseData = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // 1. Busca curso por slug
        const { data: dbCourse } = await supabase
          .from("courses")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        // Encontra curso nos dados iniciais como fallback apenas se coincidir o slug exato
        const initialCourse = INITIAL_COURSES.find((c) => c.slug === slug);
        const resolvedCourse: CourseWithProgress | null = dbCourse || initialCourse || null;

        if (!resolvedCourse) {
          setCourse(null);
          setModules([]);
          return;
        }

        // 2. Busca módulos e aulas do curso
        const { data: dbModules } = await supabase
          .from("modules")
          .select("*, lessons(*)")
          .eq("course_id", resolvedCourse.id)
          .order("sort_order", { ascending: true });

        // 3. Busca progresso do aluno
        let completedLessonIds = new Set<string>();
        if (user) {
          const { data: progressList } = await supabase
            .from("user_progress")
            .select("lesson_id, completed, notes")
            .eq("user_id", user.id);

          if (progressList) {
            progressList.forEach((p) => {
              if (p.completed) completedLessonIds.add(p.lesson_id);
            });
          }
        }

        // Mapeia módulos com aulas e status de conclusão
        let resolvedModules: ModuleWithLessons[] = [];
        if (dbModules && dbModules.length > 0) {
          resolvedModules = dbModules.map((m: any) => ({
            ...m,
            lessons: (m.lessons || [])
              .sort((a: any, b: any) => a.sort_order - b.sort_order)
              .map((l: any) => ({
                ...l,
                is_completed: completedLessonIds.has(l.id),
              })),
          }));
        } else if (initialCourse?.modules) {
          resolvedModules = initialCourse.modules.map((m) => ({
            ...m,
            lessons: m.lessons.map((l) => ({
              ...l,
              is_completed: completedLessonIds.has(l.id),
            })),
          }));
        }

        // Identifica total de aulas e concluídas
        let allLessonsList: LessonWithProgress[] = [];
        resolvedModules.forEach((m) => {
          allLessonsList = allLessonsList.concat(m.lessons);
        });

        const completedCount = allLessonsList.filter((l) => l.is_completed).length;
        const incomplete = allLessonsList.find((l) => !l.is_completed) || allLessonsList[0] || null;

        setFirstIncompleteLesson(incomplete);
        setCourse({
          ...resolvedCourse,
          total_lessons: allLessonsList.length || resolvedCourse.total_lessons,
          completed_lessons_count: completedCount,
        });
        setModules(resolvedModules);
      } catch (err) {
        console.error("Erro ao buscar detalhes do curso:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourseData();
  }, [slug]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-medium">Carregando trilha do curso...</span>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto mt-12 animate-in fade-in">
        <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 text-amber-400 flex items-center justify-center mx-auto">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Curso não encontrado</h2>
        <p className="text-xs text-gray-400 leading-relaxed">
          A trilha <strong className="text-amber-400">&ldquo;{slug}&rdquo;</strong> não foi localizada ou foi desativada.
        </p>
        <Link
          href="/cursos"
          className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-amber-500 text-gray-950 font-bold text-xs hover:brightness-105 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Catálogo de Cursos</span>
        </Link>
      </div>
    );
  }

  const examInfo = TARGET_EXAMS.find((e) => e.id === course.target_exam);
  const completedCount = course.completed_lessons_count || 0;
  const totalCount = course.total_lessons || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Botão de Retorno */}
      <div>
        <Link
          href="/cursos"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-amber-400 transition group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
          <span>Voltar ao Catálogo de Cursos</span>
        </Link>
      </div>

      {/* Hero do Curso */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0A192F] border border-gray-800 p-6 sm:p-8 lg:p-10 shadow-2xl">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-3 py-1 rounded-md text-xs font-bold border ${getCategoryBadgeClass(
                course.category
              )}`}
            >
              {getCategoryLabel(course.category)}
            </span>

            <span className="px-3 py-1 rounded-md text-xs font-bold bg-gray-900 border border-gray-800 text-amber-400">
              Edital {course.target_exam} · {examInfo?.organization}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            {course.name}
          </h1>

          {course.description && (
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              {course.description}
            </p>
          )}

          {/* Metadados e Ação Principal */}
          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-gray-800/80">
            <div className="flex items-center gap-6 text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span className="font-semibold text-white">{totalCount} aulas</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-400" />
                <span className="font-semibold text-white">Carreira {course.target_exam}</span>
              </div>
            </div>

            {/* Botão de Ação Imediata: Continuar de Onde Parou */}
            {firstIncompleteLesson && (
              <Link
                href={`/cursos/${course.slug}/aula/${firstIncompleteLesson.id}`}
                className="py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-xs tracking-wide shadow-lg shadow-amber-500/10 hover:brightness-105 transition flex items-center justify-center gap-2 shrink-0"
              >
                <PlayCircle className="w-4 h-4 fill-gray-950" />
                <span>
                  {completedCount > 0 ? "Continuar de Onde Parou" : "Iniciar Primeira Aula"}
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Barra de Progresso Global do Curso */}
      <div className="p-6 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-3">
        <h3 className="text-sm font-bold text-white">Seu Progresso nesta Trilha</h3>
        <ProgressTracker
          completedCount={completedCount}
          totalCount={totalCount}
          size="md"
        />
      </div>

      {/* Trilha Estruturada em Módulos (Accordion) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            Módulos & Cronograma de Estudos
          </h2>
          <span className="text-xs text-gray-400">
            {modules.length} {modules.length === 1 ? "módulo" : "módulos"} disponíveis
          </span>
        </div>

        <ModuleAccordion
          modules={modules}
          courseSlug={course.slug}
        />
      </div>
    </div>
  );
}
