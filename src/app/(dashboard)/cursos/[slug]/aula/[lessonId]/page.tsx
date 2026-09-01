"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { INITIAL_COURSES } from "@/lib/courses";
import { CourseWithProgress, ModuleWithLessons, LessonWithProgress } from "@/types";
import { LessonPlayer } from "@/components/courses/LessonPlayer";
import { ArrowLeft, Loader2, BookOpen, AlertCircle } from "lucide-react";

export default function AulaPlayerPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const lessonId = params?.lessonId as string;
  const supabase = createClient();

  const [course, setCourse] = useState<CourseWithProgress | null>(null);
  const [modules, setModules] = useState<ModuleWithLessons[]>([]);
  const [currentLesson, setCurrentLesson] = useState<LessonWithProgress | null>(null);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug || !lessonId) return;

    const fetchLessonAndCourse = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setUserId(user.id);
        }

        // 1. Busca curso por slug exato
        const { data: dbCourse } = await supabase
          .from("courses")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        const initialCourse = INITIAL_COURSES.find((c) => c.slug === slug);
        const resolvedCourse: CourseWithProgress | null = dbCourse || initialCourse || null;

        if (!resolvedCourse) {
          setCourse(null);
          setCurrentLesson(null);
          setModules([]);
          return;
        }

        // 2. Busca módulos e aulas do curso
        const { data: dbModules } = await supabase
          .from("modules")
          .select("*, lessons(*)")
          .eq("course_id", resolvedCourse.id)
          .order("sort_order", { ascending: true });

        // 3. Busca progresso do aluno para todas as aulas do curso
        let progressMap: Record<string, any> = {};
        if (user) {
          const { data: progressList } = await supabase
            .from("user_progress")
            .select("*")
            .eq("user_id", user.id);

          if (progressList) {
            progressList.forEach((p) => {
              progressMap[p.lesson_id] = p;
            });
          }
        }

        // Mapeia módulos com aulas
        let resolvedModules: ModuleWithLessons[] = [];
        if (dbModules && dbModules.length > 0) {
          resolvedModules = dbModules.map((m: any) => ({
            ...m,
            lessons: (m.lessons || [])
              .sort((a: any, b: any) => a.sort_order - b.sort_order)
              .map((l: any) => ({
                ...l,
                progress: progressMap[l.id] || null,
                is_completed: Boolean(progressMap[l.id]?.completed),
              })),
          }));
        } else if (initialCourse?.modules) {
          resolvedModules = initialCourse.modules.map((m) => ({
            ...m,
            lessons: m.lessons.map((l) => ({
              ...l,
              progress: progressMap[l.id] || null,
              is_completed: Boolean(progressMap[l.id]?.completed),
            })),
          }));
        }

        // Identifica a aula estritamente pelo ID ou slug correspondente
        let activeLesson: LessonWithProgress | null = null;
        for (const mod of resolvedModules) {
          const found = mod.lessons.find((l) => l.id === lessonId || l.slug === lessonId);
          if (found) {
            activeLesson = found;
            break;
          }
        }

        setCourse(resolvedCourse);
        setModules(resolvedModules);
        setCurrentLesson(activeLesson);
      } catch (err) {
        console.error("Erro ao carregar videoaula:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLessonAndCourse();
  }, [slug, lessonId]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-medium">Carregando ambiente da aula...</span>
      </div>
    );
  }

  // Estado 404 Estrito: Curso não localizado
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
          <span>Voltar ao Catálogo</span>
        </Link>
      </div>
    );
  }

  // Estado 404 Estrito: Aula não localizada no curso
  if (!currentLesson) {
    return (
      <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto mt-12 animate-in fade-in">
        <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 text-amber-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Aula não encontrada</h2>
        <p className="text-xs text-gray-400 leading-relaxed">
          A aula informada não pertence à trilha <strong className="text-amber-400">&ldquo;{course.name}&rdquo;</strong> ou foi removida.
        </p>
        <Link
          href={`/cursos/${course.slug}`}
          className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-amber-500 text-gray-950 font-bold text-xs hover:brightness-105 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para a Trilha do Curso</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-300">
      <LessonPlayer
        course={course}
        currentLesson={currentLesson}
        modules={modules}
        userId={userId}
      />
    </div>
  );
}
