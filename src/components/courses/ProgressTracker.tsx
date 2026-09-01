"use client";

import { CheckCircle2, Award } from "lucide-react";

interface ProgressTrackerProps {
  completedCount: number;
  totalCount: number;
  showDetails?: boolean;
  size?: "sm" | "md" | "lg";
}

export function ProgressTracker({
  completedCount,
  totalCount,
  showDetails = true,
  size = "md",
}: ProgressTrackerProps) {
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isFinished = totalCount > 0 && completedCount >= totalCount;

  const heightClasses = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-3.5",
  };

  return (
    <div className="w-full space-y-2">
      {showDetails && (
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-gray-400 font-medium">
            {isFinished ? (
              <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Trilha Concluída</span>
              </span>
            ) : (
              <span>
                <strong className="text-white font-bold">{completedCount}</strong> de{" "}
                <span>{totalCount} aulas concluídas</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 font-bold text-amber-400">
            <span>{percentage}%</span>
            {isFinished && <Award className="w-3.5 h-3.5 text-amber-400" />}
          </div>
        </div>
      )}

      {/* Barra de Progresso */}
      <div
        className={`w-full ${heightClasses[size]} rounded-full bg-gray-900 border border-gray-800/80 overflow-hidden relative`}
      >
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 rounded-full transition-all duration-500 ease-out shadow-sm shadow-amber-500/20"
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        />
      </div>
    </div>
  );
}
