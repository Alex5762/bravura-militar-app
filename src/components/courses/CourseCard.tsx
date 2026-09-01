"use client";

import Link from "next/link";
import { CourseWithProgress } from "@/types";
import { ProgressTracker } from "./ProgressTracker";
import { getCategoryLabel, getCategoryBadgeClass, TARGET_EXAMS } from "@/lib/utils";
import {
  BookOpen,
  ChevronRight,
  Shield,
  PlayCircle,
  Sparkles,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface CourseCardProps {
  course: CourseWithProgress;
}

export function CourseCard({ course }: CourseCardProps) {
  const examInfo = TARGET_EXAMS.find((e) => e.id === course.target_exam);
  const completed = course.completed_lessons_count || 0;
  const total = course.total_lessons || 0;
  const isStarted = completed > 0;
  const isCompleted = total > 0 && completed >= total;

  return (
    <div className="group rounded-3xl bg-[#0F172A] border border-gray-800/90 hover:border-amber-500/50 hover:bg-[#111827] transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-lg hover:shadow-amber-500/5">
      {/* Header Visual do Card */}
      <div className="p-6 space-y-4">
        {/* Badges de Categoria & Concurso */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold border ${getCategoryBadgeClass(
                course.category
              )}`}
            >
              {getCategoryLabel(course.category)}
            </span>

            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-gray-900 border border-gray-800 text-amber-400">
              Edital {course.target_exam}
            </span>
          </div>

          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Concluído</span>
            </span>
          )}
        </div>

        {/* Título & Descrição */}
        <div>
          <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition duration-200 line-clamp-2">
            {course.name}
          </h3>
          {course.description && (
            <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">
              {course.description}
            </p>
          )}
        </div>

        {/* Metadados Rápidos */}
        <div className="flex items-center gap-4 pt-1 text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-gray-500" />
            <span>{total} aulas</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-gray-500" />
            <span>{examInfo?.shortName || course.target_exam}</span>
          </div>
        </div>
      </div>

      {/* Footer com Progresso & Botão */}
      <div className="p-6 pt-3 bg-gray-950/40 border-t border-gray-800/80 space-y-4">
        <ProgressTracker
          completedCount={completed}
          totalCount={total}
          size="sm"
        />

        <Link
          href={`/cursos/${course.slug}`}
          className="w-full py-2.5 px-4 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/60 hover:bg-amber-500/10 text-white hover:text-amber-400 text-xs font-bold transition-all duration-200 flex items-center justify-between group/btn"
        >
          <span className="flex items-center gap-2">
            <PlayCircle className="w-4 h-4 text-amber-400 group-hover/btn:scale-110 transition" />
            <span>
              {isCompleted
                ? "Revisar Trilha"
                : isStarted
                ? "Continuar Estudando"
                : "Iniciar Trilha"}
            </span>
          </span>
          <ChevronRight className="w-4 h-4 text-gray-500 group-hover/btn:text-amber-400 group-hover/btn:translate-x-1 transition" />
        </Link>
      </div>
    </div>
  );
}
