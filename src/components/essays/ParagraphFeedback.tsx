"use client";

import { ParagraphAnalysis } from "@/types";
import { CheckCircle2, AlertTriangle, XCircle, FileText } from "lucide-react";

interface ParagraphFeedbackProps {
  analysis: ParagraphAnalysis[];
  essayContent: string;
}

export function ParagraphFeedback({
  analysis,
  essayContent,
}: ParagraphFeedbackProps) {
  const paragraphs = essayContent
    .split("\n\n")
    .filter((p) => p.trim().length > 0);

  const getParagraphLabel = (idx: number) => {
    if (idx === 0) return "1º Parágrafo — Introdução (Tese)";
    if (idx === 1) return "2º Parágrafo — Desenvolvimento 1";
    if (idx === 2) return "3º Parágrafo — Desenvolvimento 2";
    if (idx === 3) return "4º Parágrafo — Conclusão / Proposta";
    return `${idx + 1}º Parágrafo`;
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-6 shadow-2xl">
      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
        <FileText className="w-4 h-4 text-emerald-400" />
        <span>Análise Parágrafo a Parágrafo</span>
      </div>

      <div className="space-y-4">
        {paragraphs.map((pText, idx) => {
          const itemAnalysis = analysis?.find(
            (a) => a.paragraph_number === idx + 1
          );
          const status = itemAnalysis?.status || "good";

          return (
            <div
              key={idx}
              className={`p-5 rounded-2xl border transition space-y-3 ${
                status === "good"
                  ? "bg-gray-900/60 border-gray-800"
                  : status === "warning"
                  ? "bg-amber-500/5 border-amber-500/30"
                  : "bg-red-500/5 border-red-500/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-200">
                  {getParagraphLabel(idx)}
                </span>

                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  {status === "good" ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Adequado
                    </span>
                  ) : status === "warning" ? (
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <AlertTriangle className="w-3.5 h-3.5" /> Atenção
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-red-400">
                      <XCircle className="w-3.5 h-3.5" /> Desvio Grave
                    </span>
                  )}
                </div>
              </div>

              {/* Texto do Parágrafo */}
              <p className="text-xs sm:text-sm text-gray-300 font-sans leading-relaxed pl-3 border-l-2 border-gray-700 italic">
                &ldquo;{pText}&rdquo;
              </p>

              {/* Comentário da Banca */}
              {itemAnalysis?.comment && (
                <div className="p-3 rounded-xl bg-gray-950/80 border border-gray-800/80 text-xs text-gray-300 space-y-1">
                  <span className="font-bold text-gray-400 block">
                    Apontamento do Examinador:
                  </span>
                  <p className="leading-relaxed">{itemAnalysis.comment}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
