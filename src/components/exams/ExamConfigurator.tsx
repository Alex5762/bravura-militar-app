"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TargetExamId, QuestionSubject, QuestionDifficulty, ExamType } from "@/types";
import { TARGET_EXAMS } from "@/lib/utils";
import { SUBJECT_LABELS, INITIAL_QUESTIONS } from "@/lib/questions";
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  Zap,
  Loader2,
  X,
} from "lucide-react";

interface ExamConfiguratorProps {
  initialTargetExam?: TargetExamId;
  onClose?: () => void;
}

export function ExamConfigurator({
  initialTargetExam = "ESA",
  onClose,
}: ExamConfiguratorProps) {
  const router = useRouter();
  const supabase = createClient();

  const [targetExam, setTargetExam] = useState<TargetExamId>(initialTargetExam);
  const [selectedSubjects, setSelectedSubjects] = useState<QuestionSubject[]>([
    "matematica",
    "portugues",
  ]);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>("medio");
  const [enableTimer, setEnableTimer] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableSubjects: { id: QuestionSubject; label: string }[] = [
    { id: "matematica", label: "Matemática" },
    { id: "portugues", label: "Língua Portuguesa" },
    { id: "historia", label: "História do Brasil" },
    { id: "geografia", label: "Geografia do Brasil" },
    { id: "ingles", label: "Inglês" },
    { id: "fisica", label: "Física" },
    { id: "quimica", label: "Química" },
    { id: "direito", label: "Direito & Legislação" },
  ];

  const toggleSubject = (subjectId: QuestionSubject) => {
    if (selectedSubjects.includes(subjectId)) {
      if (selectedSubjects.length > 1) {
        setSelectedSubjects(selectedSubjects.filter((s) => s !== subjectId));
      }
    } else {
      setSelectedSubjects([...selectedSubjects, subjectId]);
    }
  };

  const handleStartExam = async () => {
    setIsCreating(true);
    setErrorMsg(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const timeLimitSeconds = enableTimer ? questionCount * 180 : 0; // 3 min por questão

      // Cria a sessão de prova no banco
      let sessionId = "";
      if (user) {
        const { data: sessionData, error: sessionError } = await supabase
          .from("exam_sessions")
          .insert({
            user_id: user.id,
            exam_type: "simulado" as ExamType,
            target_exam: targetExam,
            filters: {
              subjects: selectedSubjects,
              difficulty: difficulty,
              question_count: questionCount,
            },
            total_questions: questionCount,
            time_limit_seconds: timeLimitSeconds,
            status: "in_progress",
          })
          .select("id")
          .single();

        if (sessionError) {
          console.error("Erro ao criar sessão no banco:", sessionError);
          // Fallback para id local
          sessionId = `local-${Date.now()}`;
        } else if (sessionData) {
          sessionId = sessionData.id;
        }
      } else {
        sessionId = `local-${Date.now()}`;
      }

      // Salva dados locais temporários de configuração da sessão
      sessionStorage.setItem(
        `exam_config_${sessionId}`,
        JSON.stringify({
          targetExam,
          selectedSubjects,
          questionCount,
          timeLimitSeconds,
          difficulty,
        })
      );

      // Redireciona para o simulador ativo
      router.push(`/provas/${sessionId}`);
    } catch (err: any) {
      console.error("Erro ao iniciar simulado:", err);
      setErrorMsg("Não foi possível gerar o simulado. Tente novamente.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-gray-800 shadow-2xl space-y-6 relative animate-in fade-in duration-200">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Header do Configurador */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Configurador Personalizado</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          Gerar Novo Simulado
        </h2>
        <p className="text-xs text-gray-400">
          Personalize o edital, as disciplinas e o tempo para treinar no ritmo de prova oficial.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* 1. Escolha do Edital / Concurso Alvo */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
          1. Concurso Alvo
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {TARGET_EXAMS.map((exam) => (
            <button
              key={exam.id}
              type="button"
              onClick={() => setTargetExam(exam.id)}
              className={`p-3 rounded-2xl border text-center transition ${
                targetExam === exam.id
                  ? "bg-amber-500/10 border-amber-500 text-amber-400 font-bold shadow-sm"
                  : "bg-gray-900 border-gray-800 text-gray-400 hover:text-white hover:border-gray-700 font-medium"
              }`}
            >
              <div className="text-sm font-black">{exam.shortName}</div>
              <div className="text-[10px] text-gray-500 truncate">{exam.organization}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Seleção de Disciplinas */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
            2. Disciplinas ({selectedSubjects.length} selecionadas)
          </label>
          <span className="text-[11px] text-gray-500">Mínimo 1 matéria</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {availableSubjects.map((sub) => {
            const isSelected = selectedSubjects.includes(sub.id);
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => toggleSubject(sub.id)}
                className={`p-2.5 rounded-xl text-xs text-left border flex items-center justify-between transition ${
                  isSelected
                    ? "bg-gray-800 border-amber-500/50 text-white font-semibold"
                    : "bg-gray-900/60 border-gray-800 text-gray-400 hover:text-gray-200"
                }`}
              >
                <span className="truncate">{sub.label}</span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Quantidade de Questões & Modo de Tempo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Quantidade de Questões */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
            3. Quantidade de Questões
          </label>
          <div className="flex items-center gap-2">
            {[5, 10, 20, 30].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setQuestionCount(count)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition ${
                  questionCount === count
                    ? "bg-amber-500 text-gray-950 border-amber-500 shadow-sm"
                    : "bg-gray-900 border-gray-800 text-gray-400 hover:text-white"
                }`}
              >
                {count} questões
              </button>
            ))}
          </div>
        </div>

        {/* Modo de Tempo */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
            4. Modo de Tempo
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEnableTimer(true)}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                enableTimer
                  ? "bg-amber-500/10 border-amber-500 text-amber-400"
                  : "bg-gray-900 border-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Cronometrado ({questionCount * 3} min)</span>
            </button>

            <button
              type="button"
              onClick={() => setEnableTimer(false)}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                !enableTimer
                  ? "bg-amber-500/10 border-amber-500 text-amber-400"
                  : "bg-gray-900 border-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Treino Livre (Sem timer)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Botão de Iniciar Simulado */}
      <div className="pt-4 border-t border-gray-800/80 flex items-center justify-end gap-3">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-5 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 hover:text-white font-bold text-xs transition"
          >
            Cancelar
          </button>
        )}

        <button
          type="button"
          onClick={handleStartExam}
          disabled={isCreating}
          className="py-3 px-8 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-xs tracking-wide shadow-lg shadow-amber-500/10 hover:brightness-105 transition flex items-center gap-2"
        >
          {isCreating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileCheck2 className="w-4 h-4" />
          )}
          <span>Iniciar Simulado Agora</span>
        </button>
      </div>
    </div>
  );
}
