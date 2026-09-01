"use client";

import Link from "next/link";
import { Essay } from "@/types";
import { formatDate } from "@/lib/utils";
import { FileEdit, ChevronRight, CheckCircle2, AlertTriangle, Clock } from "lucide-react";

interface EssayHistoryListProps {
  essays: Essay[];
}

export function EssayHistoryList({ essays }: EssayHistoryListProps) {
  if (essays.length === 0) {
    return (
      <div className="p-8 sm:p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
          <FileEdit className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-white">Nenhuma redação enviada ainda</h3>
        <p className="text-xs text-gray-400 max-w-sm mx-auto">
          Escolha um tema oficial acima e envie seu primeiro texto para avaliação detalhada nas 5 Competências em 10 segundos.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {essays.map((essay) => {
        const isEvaluated = essay.status === "evaluated";
        const isApproved = (essay.final_score || 0) >= 7.0;

        return (
          <Link
            key={essay.id}
            href={`/redacao/${essay.id}`}
            className="flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-emerald-500/40 transition group shadow-md"
          >
            <div className="flex items-center gap-3.5 sm:gap-4 truncate">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-black shadow-inner ${
                  !isEvaluated
                    ? "bg-gray-800 text-gray-400"
                    : isApproved
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-red-500/20 text-red-400 border border-red-500/30"
                }`}
              >
                {isEvaluated ? essay.final_score?.toFixed(1) : "—"}
              </div>

              <div className="truncate space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-gray-900 border border-gray-800 text-gray-300">
                    {essay.target_exam}
                  </span>
                  <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition truncate">
                    {essay.theme_title}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-gray-500">
                  <span>{formatDate(essay.created_at)}</span>
                  <span>•</span>
                  <span>{essay.line_count} linhas</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              {isEvaluated ? (
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    isApproved
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-red-500/10 text-red-400 border border-red-500/20"
                  }`}
                >
                  {isApproved ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Aprovada</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Abaixo do Corte</span>
                    </>
                  )}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-900 text-gray-400 border border-gray-800">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pendente</span>
                </span>
              )}

              <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
