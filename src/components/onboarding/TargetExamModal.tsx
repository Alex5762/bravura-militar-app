"use client";

import { useState } from "react";
import { TARGET_EXAMS } from "@/lib/utils";
import { TargetExamId } from "@/types";
import {
  Shield,
  CheckCircle,
  Crosshair,
  Sparkles,
  ArrowRight,
  X,
} from "lucide-react";

interface TargetExamModalProps {
  isOpen: boolean;
  onClose?: () => void;
  currentExam?: TargetExamId | null;
  onSelectExam: (examId: TargetExamId) => void;
  isDismissable?: boolean;
}

export function TargetExamModal({
  isOpen,
  onClose,
  currentExam,
  onSelectExam,
  isDismissable = true,
}: TargetExamModalProps) {
  const [selected, setSelected] = useState<TargetExamId>(currentExam || "ESA");

  if (!isOpen) return null;

  const handleConfirm = () => {
    onSelectExam(selected);
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#0F172A] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Efeito luminoso superior */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600" />

        {/* Header do Modal */}
        <div className="p-6 pb-4 flex items-start justify-between border-b border-gray-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Crosshair className="w-5 h-5" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Direcionamento Pedagógico</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Qual é o seu Concurso-Alvo?
              </h2>
            </div>
          </div>

          {isDismissable && onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800/80 transition"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Descrição */}
        <div className="px-6 pt-4 text-sm text-gray-400">
          Personalizaremos seu dashboard, simulados, questões recomendadas e IA de estudos com base no edital do concurso selecionado.
        </div>

        {/* Grid de Opções */}
        <div className="p-6 overflow-y-auto space-y-3">
          {TARGET_EXAMS.map((exam) => {
            const isSelected = selected === exam.id;
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => setSelected(exam.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start gap-4 ${
                  isSelected
                    ? "bg-amber-500/10 border-amber-500/50 shadow-md shadow-amber-500/5 ring-1 ring-amber-500/30"
                    : "bg-gray-900/60 border-gray-800 hover:border-gray-700 hover:bg-gray-900"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 font-black text-sm tracking-wider ${
                    isSelected
                      ? "bg-amber-500 text-gray-950 shadow-sm"
                      : "bg-gray-800 text-gray-300 border border-gray-700"
                  }`}
                >
                  {exam.shortName.substring(0, 3).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-white text-base">
                      {exam.name}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-gray-800 text-gray-300 border border-gray-700">
                      {exam.organization}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                    {exam.description}
                  </p>
                </div>

                <div className="shrink-0 mt-1">
                  {isSelected ? (
                    <CheckCircle className="w-5 h-5 text-amber-400" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-gray-700" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Rodapé do Modal */}
        <div className="p-6 pt-4 border-t border-gray-800/80 bg-gray-950/50 flex items-center justify-between gap-4">
          <div className="text-xs text-gray-500 hidden sm:block">
            Você pode alterar seu concurso-alvo a qualquer momento no topo do painel.
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full sm:w-auto ml-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-sm tracking-wide shadow-lg shadow-amber-500/10 hover:brightness-105 active:scale-[0.99] transition flex items-center justify-center gap-2"
          >
            <span>Confirmar Concurso-Alvo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
