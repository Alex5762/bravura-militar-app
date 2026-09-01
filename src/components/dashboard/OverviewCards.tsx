"use client";

import { UserStats } from "@/types";
import { formatStudyTime } from "@/lib/utils";
import { Flame, Target, Clock, Award, FileEdit } from "lucide-react";

interface OverviewCardsProps {
  stats: UserStats | null;
}

export function OverviewCards({ stats }: OverviewCardsProps) {
  const totalQuestions = stats?.total_questions_answered || 0;
  const totalCorrect = stats?.total_correct || 0;
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const studySeconds = stats?.total_study_seconds || 0;
  const totalEssays = stats?.total_essays_evaluated || 0;
  const avgEssay = stats?.avg_essay_score || 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {/* Ofensiva */}
      <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-4 hover:border-amber-500/30 transition">
        <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
          <Flame className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-gray-400 font-medium">Ofensiva</div>
          <div className="text-xl sm:text-2xl font-black text-white">
            1 <span className="text-xs font-normal text-gray-400">dia ativo</span>
          </div>
        </div>
      </div>

      {/* Questões Respondidas */}
      <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-4 hover:border-blue-500/30 transition">
        <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
          <Target className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-gray-400 font-medium">Questões Feitas</div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {totalQuestions}{" "}
            <span className="text-xs font-normal text-gray-400">
              ({accuracy}% acerto)
            </span>
          </div>
        </div>
      </div>

      {/* Tempo Líquido de Estudo */}
      <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-4 hover:border-emerald-500/30 transition">
        <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-gray-400 font-medium">Tempo de Estudo</div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {formatStudyTime(studySeconds)}
          </div>
        </div>
      </div>

      {/* Redações / Média */}
      <div className="p-5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-4 hover:border-purple-500/30 transition">
        <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
          <Award className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-gray-400 font-medium">Média Redação</div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {totalEssays > 0 ? avgEssay.toFixed(1) : "—"}{" "}
            <span className="text-xs font-normal text-gray-400">
              {totalEssays > 0 ? `(${totalEssays} envios)` : "Sem envios"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
