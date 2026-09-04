"use client";

import { useState } from "react";
import Link from "next/link";
import { EssayTheme, TargetExamId } from "@/types";
import { BookOpen, PenTool, ArrowRight, Sparkles, Filter, ChevronDown } from "lucide-react";

interface ThemeCatalogProps {
  themes: EssayTheme[];
}

export function ThemeCatalog({ themes }: ThemeCatalogProps) {
  const [selectedExam, setSelectedExam] = useState<string>("ALL");
  const [activeMotivatingModal, setActiveMotivatingModal] = useState<EssayTheme | null>(
    null
  );

  const filteredThemes = themes.filter((t) => {
    if (selectedExam === "ALL") return true;
    return t.target_exam === selectedExam || t.target_exam === "GERAL";
  });

  const exams: { id: string; label: string }[] = [
    { id: "ALL", label: "Todos os Editais" },
    { id: "ESA", label: "ESA" },
    { id: "EsPCEx", label: "EsPCEx" },
    { id: "EEAr", label: "EEAr" },
    { id: "PM", label: "Polícia Militar" },
    { id: "CBM", label: "Bombeiros" },
  ];

  return (
    <div className="space-y-6">
      {/* Filtro por Concurso */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <Filter className="w-4 h-4 text-gray-500 flex-shrink-0 mr-1" />
        {exams.map((exam) => (
          <button
            key={exam.id}
            onClick={() => setSelectedExam(exam.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex-shrink-0 ${
              selectedExam === exam.id
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-lg shadow-emerald-950/30"
                : "bg-gray-900/80 text-gray-400 hover:text-white border border-gray-800"
            }`}
          >
            {exam.label}
          </button>
        ))}
      </div>

      {/* Grid de Temas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredThemes.map((theme) => (
          <div
            key={theme.id}
            className="flex flex-col justify-between p-5 sm:p-6 rounded-3xl bg-[#0F172A] border border-gray-800 hover:border-emerald-500/30 transition group shadow-xl"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {theme.target_exam}
                </span>
                <span className="text-xs text-gray-500 font-medium">
                  {theme.min_lines} a {theme.max_lines} linhas
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-white leading-snug group-hover:text-emerald-300 transition">
                {theme.title}
              </h3>

              {theme.motivating_texts && theme.motivating_texts.length > 0 && (
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  {theme.motivating_texts[0].content}
                </p>
              )}
            </div>

            <div className="pt-5 mt-4 border-t border-gray-800/80 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveMotivatingModal(theme)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-gray-200 transition"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Textos Motivadores</span>
              </button>

              <Link
                href={`/redacao/nova?themeId=${theme.id}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-950/40"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Escrever Redação</span>
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Textos Motivadores */}
      {activeMotivatingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-3xl bg-[#0B1120] border border-gray-800 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {activeMotivatingModal.target_exam}
                </span>
                <span className="text-xs text-gray-400">Coletânea Oficial</span>
              </div>
              <button
                onClick={() => setActiveMotivatingModal(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800"
              >
                ✕
              </button>
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                {activeMotivatingModal.title}
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                A partir da leitura dos textos motivadores e com base nos seus conhecimentos, redija um texto dissertativo-argumentativo em norma culta.
              </p>
            </div>

            <div className="space-y-4">
              {activeMotivatingModal.motivating_texts?.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#0F172A] border border-gray-800/80 space-y-2"
                >
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wide">
                    {item.title}
                  </span>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed italic">
                    &ldquo;{item.content}&rdquo;
                  </p>
                  {item.source && (
                    <span className="block text-[11px] text-gray-500 text-right">
                      Fonte: {item.source}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-gray-800 flex justify-end gap-3">
              <button
                onClick={() => setActiveMotivatingModal(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white bg-gray-900 border border-gray-800"
              >
                Fechar
              </button>
              <Link
                href={`/redacao/nova?themeId=${activeMotivatingModal.id}`}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition shadow-lg shadow-emerald-950/40 flex items-center gap-2"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Começar a Escrever</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
