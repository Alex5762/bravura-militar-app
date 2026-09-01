"use client";

import { useState } from "react";
import Link from "next/link";
import { ModuleWithLessons, LessonWithProgress } from "@/types";
import { formatDuration } from "@/lib/utils";
import {
  ChevronDown,
  ChevronRight,
  PlayCircle,
  CheckCircle2,
  Lock,
  FileText,
  Clock,
  Sparkles,
} from "lucide-react";

interface ModuleAccordionProps {
  modules: ModuleWithLessons[];
  courseSlug: string;
  activeLessonId?: string;
  onSelectLesson?: (lesson: LessonWithProgress) => void;
}

export function ModuleAccordion({
  modules,
  courseSlug,
  activeLessonId,
  onSelectLesson,
}: ModuleAccordionProps) {
  // Inicialmente abre o primeiro módulo ou o módulo que contém a aula ativa
  const [expandedModuleIds, setExpandedModuleIds] = useState<string[]>(() => {
    if (activeLessonId) {
      const activeMod = modules.find((m) =>
        m.lessons.some((l) => l.id === activeLessonId)
      );
      if (activeMod) return [activeMod.id];
    }
    return modules.length > 0 ? [modules[0].id] : [];
  });

  const toggleModule = (moduleId: string) => {
    setExpandedModuleIds((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  return (
    <div className="space-y-4">
      {modules.map((module, index) => {
        const isExpanded = expandedModuleIds.includes(module.id);
        const completedLessons = module.lessons.filter((l) => l.is_completed || l.progress?.completed).length;
        const totalLessons = module.lessons.length;
        const isModuleFinished = totalLessons > 0 && completedLessons >= totalLessons;

        return (
          <div
            key={module.id}
            className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
              isExpanded
                ? "bg-[#0F172A] border-gray-700/80 shadow-md"
                : "bg-gray-900/60 border-gray-800 hover:border-gray-700"
            }`}
          >
            {/* Header do Módulo (Accordion Trigger) */}
            <button
              type="button"
              onClick={() => toggleModule(module.id)}
              className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-4 select-none"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 transition ${
                    isModuleFinished
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : isExpanded
                      ? "bg-amber-500 text-gray-950 shadow-sm"
                      : "bg-gray-800 text-gray-400"
                  }`}
                >
                  {isModuleFinished ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                      {module.name}
                    </h4>
                  </div>
                  {module.description && (
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                      {module.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-semibold text-gray-400 bg-gray-950/60 px-2.5 py-1 rounded-lg border border-gray-800 hidden sm:inline-block">
                  {completedLessons}/{totalLessons} aulas
                </span>

                <div className="w-7 h-7 rounded-lg bg-gray-800/80 flex items-center justify-center text-gray-400">
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-amber-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </div>
              </div>
            </button>

            {/* Lista de Aulas do Módulo */}
            {isExpanded && (
              <div className="border-t border-gray-800/80 divide-y divide-gray-800/50 bg-gray-950/30 animate-in fade-in-50 duration-200">
                {module.lessons.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-500">
                    Nenhuma aula cadastrada neste módulo ainda.
                  </div>
                ) : (
                  module.lessons.map((lesson, lessonIndex) => {
                    const isCompleted = lesson.is_completed || lesson.progress?.completed;
                    const isActive = activeLessonId === lesson.id;

                    const content = (
                      <div
                        className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-colors duration-150 ${
                          isActive
                            ? "bg-amber-500/10 border-l-4 border-amber-500 text-amber-400 font-semibold"
                            : "hover:bg-gray-900/60 text-gray-300 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="shrink-0">
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : isActive ? (
                              <PlayCircle className="w-4 h-4 text-amber-400 fill-amber-400/20" />
                            ) : (
                              <PlayCircle className="w-4 h-4 text-gray-500 group-hover:text-gray-400" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-medium truncate flex items-center gap-2">
                              <span>
                                {lessonIndex + 1}. {lesson.title}
                              </span>
                              {lesson.is_free_preview && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 border border-blue-500/30 text-blue-400">
                                  Degustação
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 text-xs text-gray-400">
                          {lesson.pdf_url && (
                            <span
                              title="Material em PDF incluso"
                              className="hidden sm:flex items-center gap-1 text-gray-400"
                            >
                              <FileText className="w-3.5 h-3.5 text-gray-400" />
                              <span className="text-[11px]">PDF</span>
                            </span>
                          )}

                          <div className="flex items-center gap-1 text-gray-400">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{formatDuration(lesson.duration_seconds)}</span>
                          </div>
                        </div>
                      </div>
                    );

                    if (onSelectLesson) {
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => onSelectLesson(lesson)}
                          className="w-full text-left cursor-pointer"
                        >
                          {content}
                        </button>
                      );
                    }

                    return (
                      <Link
                        key={lesson.id}
                        href={`/cursos/${courseSlug}/aula/${lesson.id}`}
                        className="block cursor-pointer"
                      >
                        {content}
                      </Link>
                    );
                  })
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
