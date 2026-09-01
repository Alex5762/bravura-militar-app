"use client";

import { EssayFeedbackDetailed } from "@/types";
import { CheckCircle2, AlertCircle, ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";

interface RubricBreakdownProps {
  feedback: EssayFeedbackDetailed;
}

export function RubricBreakdown({ feedback }: RubricBreakdownProps) {
  return (
    <div className="space-y-6">
      {/* Parecer Geral da Banca */}
      {feedback.summary && (
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-2 shadow-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
            <MessageSquare className="w-4 h-4" />
            <span>Parecer Geral da Banca Examinadora</span>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed font-sans">
            {feedback.summary}
          </p>
        </div>
      )}

      {/* Grid de Pontos Fortes e Pontos a Melhorar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pontos Fortes */}
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0F172A] border border-emerald-500/30 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
            <ThumbsUp className="w-4 h-4" />
            <span>Pontos Fortes Identificados</span>
          </div>

          <ul className="space-y-2.5">
            {feedback.strengths.map((st, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-gray-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{st}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pontos de Atenção / Desvios */}
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0F172A] border border-amber-500/30 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
            <ThumbsDown className="w-4 h-4" />
            <span>Pontos de Atenção & Correções</span>
          </div>

          <ul className="space-y-2.5">
            {feedback.weaknesses.map((wk, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-gray-200">
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{wk}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
