"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CourseWithProgress, LessonWithProgress, ModuleWithLessons } from "@/types";
import { ModuleAccordion } from "./ModuleAccordion";
import { createClient } from "@/lib/supabase/client";
import { formatDuration } from "@/lib/utils";
import {
  Play,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  BookOpen,
  Edit3,
  BrainCircuit,
  Download,
  Clock,
  Sparkles,
  ArrowLeft,
  Menu,
  X,
  Save,
  Loader2,
} from "lucide-react";

interface LessonPlayerProps {
  course: CourseWithProgress;
  currentLesson: LessonWithProgress;
  modules: ModuleWithLessons[];
  userId: string;
}

export function LessonPlayer({
  course,
  currentLesson,
  modules,
  userId,
}: LessonPlayerProps) {
  const router = useRouter();
  const supabase = createClient();

  const [isCompleted, setIsCompleted] = useState(
    Boolean(currentLesson.is_completed || currentLesson.progress?.completed)
  );
  const [isSavingProgress, setIsSavingProgress] = useState(false);
  const [activeTab, setActiveTab] = useState<"theory" | "material" | "notes" | "ai">("theory");
  const [notes, setNotes] = useState(currentLesson.progress?.notes || "");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [notesSavedStatus, setNotesSavedStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Mapeia todas as aulas de forma linear para navegação anterior/próxima
  const allLessons: { lesson: LessonWithProgress; moduleName: string }[] = [];
  modules.forEach((mod) => {
    mod.lessons.forEach((l) => {
      allLessons.push({ lesson: l, moduleName: mod.name });
    });
  });

  const currentIndex = allLessons.findIndex((item) => item.lesson.id === currentLesson.id);
  const previousLesson = currentIndex > 0 ? allLessons[currentIndex - 1].lesson : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1].lesson : null;

  // Atualiza estado local quando a lição muda
  useEffect(() => {
    setIsCompleted(Boolean(currentLesson.is_completed || currentLesson.progress?.completed));
    setNotes(currentLesson.progress?.notes || "");
    setProgressError(null);
    setNotesSavedStatus(null);
  }, [currentLesson]);

  // Conclusão Otimista da Aula com Verificação de Erro e Reversão
  const handleToggleCompleted = async () => {
    const previousState = isCompleted;
    const newCompleted = !previousState;
    setIsCompleted(newCompleted); // Atualização otimista imediata na UI
    setProgressError(null);

    setIsSavingProgress(true);
    try {
      let targetUserId = userId;
      if (!targetUserId) {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        targetUserId = authUser?.id || "";
      }

      if (!targetUserId) {
        throw new Error("Usuário não autenticado.");
      }

      const { error } = await supabase.from("user_progress").upsert({
        user_id: targetUserId,
        lesson_id: currentLesson.id,
        completed: newCompleted,
        completed_at: newCompleted ? new Date().toISOString() : null,
        last_accessed_at: new Date().toISOString(),
      });

      if (error) {
        throw error;
      }

      // Se concluiu a aula e há uma próxima lição disponível, atualiza cache
      if (newCompleted && nextLesson) {
        router.refresh();
      }
    } catch (err: any) {
      console.error("Erro ao persistir progresso da aula:", err);
      setIsCompleted(previousState); // Reverte o estado visual imediatamente
      setProgressError("Não foi possível salvar o progresso. Verifique sua conexão e tente novamente.");
      setTimeout(() => setProgressError(null), 4000);
    } finally {
      setIsSavingProgress(false);
    }
  };

  // Salvamento de Anotações Pessoais com Verificação de Erro
  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    setNotesSavedStatus(null);
    try {
      let targetUserId = userId;
      if (!targetUserId) {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        targetUserId = authUser?.id || "";
      }

      if (!targetUserId) {
        throw new Error("Usuário não autenticado.");
      }

      const { error } = await supabase.from("user_progress").upsert({
        user_id: targetUserId,
        lesson_id: currentLesson.id,
        notes: notes,
        last_accessed_at: new Date().toISOString(),
      });

      if (error) {
        throw error;
      }

      setNotesSavedStatus({
        type: "success",
        message: "Anotações salvas com sucesso!",
      });
      setTimeout(() => setNotesSavedStatus(null), 3000);
    } catch (err: any) {
      console.error("Erro ao salvar anotações:", err);
      setNotesSavedStatus({
        type: "error",
        message: "Erro ao salvar anotações. Verifique sua conexão.",
      });
      setTimeout(() => setNotesSavedStatus(null), 4000);
    } finally {
      setIsSavingNotes(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-8rem)]">
      {/* Coluna Principal: Player de Vídeo e Abas de Conteúdo */}
      <div className="flex-1 flex flex-col space-y-6 min-w-0">
        {/* Navegação Superior / Voltar para a Trilha */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href={`/cursos/${course.slug}`}
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-amber-400 transition group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
            <span>Voltar para a Trilha de {course.name}</span>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-300 hover:text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Menu className="w-4 h-4" />
            <span>Ver Aulas</span>
          </button>
        </div>

        {/* Container do Player de Vídeo (16:9 Responsivo) */}
        <div className="relative rounded-3xl bg-black border border-gray-800 overflow-hidden shadow-2xl aspect-video w-full flex items-center justify-center group">
          {currentLesson.video_url ? (
            <iframe
              src={currentLesson.video_url}
              title={currentLesson.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="text-center p-8 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                <Play className="w-8 h-8 fill-amber-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Videoaula em Produção</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Esta aula está sendo finalizada com a narração e animação do edital {course.target_exam}.
              </p>
            </div>
          )}
        </div>

        {/* Barra de Controles e Ações da Aula */}
        <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Edital {course.target_exam} · {course.name}</span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              {currentLesson.title}
            </h1>
            <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatDuration(currentLesson.duration_seconds)}</span>
              </span>
            </div>
          </div>

          {/* Botões de Ação: Conclusão Otimista & Navegação */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={handleToggleCompleted}
              disabled={isSavingProgress}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 shadow-sm ${
                isCompleted
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                  : "bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 hover:brightness-105"
              }`}
            >
              {isSavingProgress ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className={`w-4 h-4 ${isCompleted ? "text-emerald-400" : "text-gray-950"}`} />
              )}
              <span>{isCompleted ? "Aula Concluída" : "Marcar como Concluída"}</span>
            </button>

            {/* Próxima Aula */}
            {nextLesson && (
              <Link
                href={`/cursos/${course.slug}/aula/${nextLesson.id}`}
                className="py-2.5 px-4 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-gray-800 transition"
              >
                <span>Próxima</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Alerta de Erro de Progresso */}
        {progressError && (
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs font-medium animate-in fade-in">
            {progressError}
          </div>
        )}

        {/* Abas Inferiores: Teoria / Material PDF / Anotações / IA */}
        <div className="rounded-3xl bg-[#0F172A] border border-gray-800 overflow-hidden shadow-lg">
          {/* Header das Abas */}
          <div className="flex items-center border-b border-gray-800 overflow-x-auto bg-gray-950/40 scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveTab("theory")}
              className={`px-5 py-3.5 text-xs font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                activeTab === "theory"
                  ? "border-amber-500 text-amber-400 bg-amber-500/5"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Resumo & Teoria</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("material")}
              className={`px-5 py-3.5 text-xs font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                activeTab === "material"
                  ? "border-amber-500 text-amber-400 bg-amber-500/5"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Material de Apoio (PDF)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("notes")}
              className={`px-5 py-3.5 text-xs font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                activeTab === "notes"
                  ? "border-amber-500 text-amber-400 bg-amber-500/5"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>Minhas Anotações</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("ai")}
              className={`px-5 py-3.5 text-xs font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                activeTab === "ai"
                  ? "border-amber-500 text-amber-400 bg-amber-500/5"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <BrainCircuit className="w-4 h-4" />
              <span>Tirar Dúvida com IA</span>
            </button>
          </div>

          {/* Conteúdo da Aba Ativa */}
          <div className="p-6">
            {activeTab === "theory" && (
              <div className="prose prose-invert max-w-none text-sm text-gray-300 leading-relaxed space-y-4">
                {currentLesson.content_html ? (
                  <div dangerouslySetInnerHTML={{ __html: currentLesson.content_html }} />
                ) : (
                  <p className="text-gray-400 text-xs">
                    O resumo teórico completo desta aula estará disponível em breve.
                  </p>
                )}
              </div>
            )}

            {activeTab === "material" && (
              <div className="space-y-4">
                {currentLesson.pdf_url ? (
                  <div className="p-5 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          Apostila em PDF — {currentLesson.title}
                        </h4>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Resumo esquematizado e questões comentadas de fixação.
                        </p>
                      </div>
                    </div>

                    <a
                      href={currentLesson.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4" />
                      <span>Baixar PDF</span>
                    </a>
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-gray-500">
                    Nenhum material em PDF anexado para esta aula.
                  </div>
                )}
              </div>
            )}

            {activeTab === "notes" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    Suas anotações pessoais são salvas no seu perfil e ficam disponíveis para revisão.
                  </span>
                  {notesSavedStatus && (
                    <span
                      className={`text-xs font-semibold animate-in fade-in ${
                        notesSavedStatus.type === "success"
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {notesSavedStatus.message}
                    </span>
                  )}
                </div>

                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Escreva aqui seus resumos, dúvidas, fórmulas ou mnemônicos desta aula..."
                  rows={6}
                  className="w-full p-4 rounded-2xl bg-gray-900 border border-gray-800 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-200 resize-y"
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes}
                    className="py-2.5 px-5 rounded-xl bg-amber-500 text-gray-950 font-bold text-xs hover:brightness-105 transition flex items-center gap-2 disabled:opacity-60"
                  >
                    {isSavingNotes ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>Salvar Anotações</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === "ai" && (
              <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/40 via-gray-900 to-[#0F172A] border border-purple-500/20 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto">
                  <BrainCircuit className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">IA Assistente 24/7</h3>
                  <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
                    Precisa de uma explicação passo a passo ou de um mnemônico militar para fixar o assunto de <strong>{currentLesson.title}</strong>?
                  </p>
                </div>
                <Link
                  href="/ia"
                  className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition shadow-lg shadow-purple-500/20"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Iniciar Chat com a IA sobre esta aula</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Coluna Lateral: Trilha de Aulas do Curso (Desktop Retrátil) */}
      <div
        className={`lg:w-80 shrink-0 space-y-4 ${
          sidebarOpen ? "block" : "hidden lg:block"
        }`}
      >
        <div className="p-5 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 sticky top-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Conteúdo do Curso</h3>
            <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
              {course.total_lessons} aulas
            </span>
          </div>

          {/* Accordion de Módulos e Lições */}
          <div className="max-h-[calc(100vh-16rem)] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-800">
            <ModuleAccordion
              modules={modules}
              courseSlug={course.slug}
              activeLessonId={currentLesson.id}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
