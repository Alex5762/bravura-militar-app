"use client";

import { RewriteSuggestion } from "@/types";
import { Sparkles, ArrowRight, Check, X } from "lucide-react";

interface RewriteSuggestionsProps {
  suggestions: RewriteSuggestion[];
}

export function RewriteSuggestions({ suggestions }: RewriteSuggestionsProps) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-6 shadow-2xl">
      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
        <Sparkles className="w-4 h-4 text-purple-400" />
        <span>Sugestões Práticas de Reescrita & Lapidação</span>
      </div>

      <div className="space-y-4">
        {suggestions.map((item, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* Trecho Original */}
              <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/20 space-y-1.5">
                <div className="flex items-center gap-1.5 text-red-400 font-bold">
                  <X className="w-3.5 h-3.5" />
                  <span>Como Você Escreveu:</span>
                </div>
                <p className="text-gray-300 italic leading-relaxed">&ldquo;{item.original}&rdquo;</p>
              </div>

              {/* Sugestão Lapidada */}
              <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-1.5">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <Check className="w-3.5 h-3.5" />
                  <span>Sugestão em Norma Culta Militar:</span>
                </div>
                <p className="text-emerald-200 font-medium leading-relaxed">
                  &ldquo;{item.suggested}&rdquo;
                </p>
              </div>
            </div>

            {item.reason && (
              <div className="text-[11px] text-gray-400 pt-1">
                <span className="font-bold text-gray-300">Justificativa: </span>
                {item.reason}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
