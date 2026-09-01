"use client";

import { EssayScores } from "@/types";
import { Award, CheckCircle2, AlertTriangle, TrendingUp, Sparkles } from "lucide-react";

interface EssayScoreCardProps {
  finalScore: number;
  scores: EssayScores;
  targetExam: string;
}

export function EssayScoreCard({
  finalScore,
  scores,
  targetExam,
}: EssayScoreCardProps) {
  const isApproved = finalScore >= 7.0;
  const isCompetitive = finalScore >= 8.5;

  const competencies: {
    key: keyof EssayScores;
    title: string;
    label: string;
    score: number;
  }[] = [
    {
      key: "c1",
      title: "Competência 1",
      label: "Adequação ao Tema e Gênero",
      score: scores.c1,
    },
    {
      key: "c2",
      title: "Competência 2",
      label: "Norma Culta e Gramática",
      score: scores.c2,
    },
    {
      key: "c3",
      title: "Competência 3",
      label: "Estrutura dos Parágrafos e Coesão",
      score: scores.c3,
    },
    {
      key: "c4",
      title: "Competência 4",
      label: "Argumentação e Repertório",
      score: scores.c4,
    },
    {
      key: "c5",
      title: "Competência 5",
      label: "Proposta de Conclusão e Fechamento",
      score: scores.c5,
    },
  ];

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-6 shadow-2xl">
      {/* Topo com Nota Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-gray-800">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Espelho Oficial — {targetExam}
            </span>
            <span className="text-xs text-gray-400">Banca Examinadora Militar</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Resultado da Avaliação
          </h2>
        </div>

        {/* Card da Nota Geral */}
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-900/90 border border-gray-800">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black shadow-lg ${
              isCompetitive
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                : isApproved
                ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                : "bg-red-500/20 text-red-400 border border-red-500/40"
            }`}
          >
            {finalScore.toFixed(1)}
          </div>
          <div>
            <span className="text-[11px] text-gray-500 uppercase tracking-wider font-bold block">
              Nota Final (0 a 10)
            </span>
            <div className="flex items-center gap-1.5 text-xs font-bold mt-0.5">
              {isCompetitive ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Altamente Competitiva</span>
                </>
              ) : isApproved ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-400">Aprovada (Acima do Corte)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-red-400">Abaixo do Corte (Mínimo 7.0)</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Barras das 5 Competências */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
          Desempenho por Competência (0.0 a 2.0 pts)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {competencies.map((comp) => {
            const pct = (comp.score / 2.0) * 100;
            return (
              <div
                key={comp.key}
                className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-gray-200 block">{comp.title}</span>
                    <span className="text-[11px] text-gray-400">{comp.label}</span>
                  </div>
                  <span className="font-black text-sm text-emerald-400">
                    {comp.score.toFixed(1)}{" "}
                    <span className="text-[10px] text-gray-500 font-normal">/ 2.0</span>
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-gray-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
