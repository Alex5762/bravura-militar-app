"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { INITIAL_COURSES } from "@/lib/courses";
import { CourseWithProgress, CourseCategory, TargetExamId } from "@/types";
import { CourseCard } from "@/components/courses/CourseCard";
import { TARGET_EXAMS } from "@/lib/utils";
import {
  BookOpen,
  Search,
  Filter,
  Shield,
  Layers,
  Sparkles,
  Loader2,
} from "lucide-react";

export default function CursosPage() {
  const supabase = createClient();
  const [courses, setCourses] = useState<CourseWithProgress[]>(INITIAL_COURSES);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedExam, setSelectedExam] = useState<string>("all");

  useEffect(() => {
    const fetchCoursesAndProgress = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // 1. Busca cursos do banco
        const { data: dbCourses, error: coursesError } = await supabase
          .from("courses")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true });

        // 2. Busca progresso do aluno se logado
        let progressMap: Record<string, number> = {};
        if (user) {
          const { data: progressData } = await supabase
            .from("user_progress")
            .select("lesson_id, completed, lessons!inner(module_id, modules!inner(course_id))")
            .eq("user_id", user.id)
            .eq("completed", true);

          if (progressData) {
            progressData.forEach((item: any) => {
              const courseId = item.lessons?.modules?.course_id;
              if (courseId) {
                progressMap[courseId] = (progressMap[courseId] || 0) + 1;
              }
            });
          }
        }

        if (dbCourses && dbCourses.length > 0) {
          const mappedCourses: CourseWithProgress[] = dbCourses.map((c: any) => ({
            ...c,
            completed_lessons_count: progressMap[c.id] || 0,
          }));
          setCourses(mappedCourses);
        } else {
          // Fallback para cursos iniciais estruturados
          const mappedInitial = INITIAL_COURSES.map((c) => ({
            ...c,
            completed_lessons_count: progressMap[c.id] || 0,
          }));
          setCourses(mappedInitial);
        }
      } catch (err) {
        console.error("Erro ao carregar cursos:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCoursesAndProgress();
  }, []);

  // Filtragem dos Cursos
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (course.description && course.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      course.target_exam.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || course.category === selectedCategory;

    const matchesExam =
      selectedExam === "all" || course.target_exam === selectedExam;

    return matchesSearch && matchesCategory && matchesExam;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header do Catálogo */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0A192F] border border-gray-800 p-6 sm:p-8 shadow-xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Trilhas Estruturadas por Edital</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            Catálogo de Cursos & Disciplinas
          </h1>

          <p className="text-sm text-gray-400 leading-relaxed">
            Teoria essencial e prática obrigatória divididas por módulos objetivos. Selecione sua carreira ou explore as disciplinas do seu concurso-alvo.
          </p>
        </div>
      </div>

      {/* Barra de Filtros & Busca */}
      <div className="p-4 sm:p-6 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Busca Textual */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar curso, disciplina ou palavra-chave..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#111827] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-200"
            />
          </div>

          {/* Filtro por Concurso-Alvo */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedExam("all")}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                selectedExam === "all"
                  ? "bg-amber-500 text-gray-950 shadow-sm"
                  : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              Todos os Editais
            </button>
            {TARGET_EXAMS.map((exam) => (
              <button
                key={exam.id}
                type="button"
                onClick={() => setSelectedExam(exam.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                  selectedExam === exam.id
                    ? "bg-amber-500 text-gray-950 shadow-sm"
                    : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
                }`}
              >
                {exam.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Abas de Categorias Militares */}
        <div className="pt-2 border-t border-gray-800/80 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
              selectedCategory === "all"
                ? "bg-gray-800 text-white font-bold"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Todas as Carreiras
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory("forcas_armadas")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
              selectedCategory === "forcas_armadas"
                ? "bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Forças Armadas (Exército & Aeronáutica)
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory("policiais")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
              selectedCategory === "policiais"
                ? "bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Carreiras Policiais (PM)
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory("bombeiros")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
              selectedCategory === "bombeiros"
                ? "bg-red-500/20 text-red-400 font-bold border border-red-500/30"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Corpo de Bombeiros (CBM)
          </button>
        </div>
      </div>

      {/* Grid de Cursos */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          <span className="text-sm font-medium">Carregando trilhas de estudo...</span>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 text-gray-500 flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Nenhum curso encontrado</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Não encontramos trilhas correspondentes aos filtros selecionados. Tente buscar por outros termos ou limpe os filtros.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
