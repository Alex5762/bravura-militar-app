"use client";

import { BookOpen } from "lucide-react";

interface SubjectStats {
  subject: string;
  label: string;
  answered: number;
  correct: number;
}

interface SubjectProgressBarsProps {
  breakdown?: Record<string, { answered: number; correct: number }>;
}

export function SubjectProgressBars({ breakdown = {} }: SubjectProgressBarsProps) {
  const defaultSubjects = [
    { key: "matematica", label: "Matemática" },
    { key: "portugues", label: "Língua Portuguesa" },
    { key: "historia", label: "História do Brasil" },
    { key: "geografia", label: "Geografia" },
    { key: "ingles", label: "Língua Inglesa" },
    { key: "legislacao", label: "Direito & Legislação" },
  ];

  const items: SubjectStats[] = defaultSubjects.map((s) => {
    const data = breakdown[s.key] || { answered: 0, correct: 0 };
    return {
      subject: s.key,
      label: s.label,
      answered: data.answered,
      correct: data.correct,
    };
  });

  return (
    <div className="p-6 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-white">
            Desempenho por Disciplina
          </h3>
        </div>
        <span className="text-xs text-gray-400">Taxa de assertividade</span>
      </div>

      <div className="space-y-4">
        {items.map((item) => {
          const accuracy =
            item.answered > 0 ? Math.round((item.correct / item.answered) * 100) : 0;

          return (
            <div key={item.subject} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-300 font-medium">{item.label}</span>
                <span className="text-gray-400">
                  {item.answered > 0 ? (
                    <strong className="text-amber-400 font-bold">
                      {accuracy}% ({item.correct}/{item.answered})
                    </strong>
                  ) : (
                    <span className="text-gray-500">Sem questões</span>
                  )}
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-gray-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full transition-all duration-300"
                  style={{ width: `${item.answered > 0 ? accuracy : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
