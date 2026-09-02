"use client";

import { Activity, AlertCircle, Dumbbell, ShieldAlert, Plus } from "lucide-react";

interface TafEmptyStateProps {
  type: "no_profile" | "no_tests" | "no_results" | "error";
  message?: string;
  onAction?: () => void;
  actionLabel?: string;
}

export function TafEmptyState({
  type,
  message,
  onAction,
  actionLabel,
}: TafEmptyStateProps) {
  if (type === "no_profile") {
    return (
      <div className="p-8 sm:p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto my-8">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-white">Nenhum perfil TAF configurado</h3>
        <p className="text-xs text-gray-400 leading-relaxed">
          {message || "Nenhum perfil de edital militar foi encontrado para este filtro. Selecione um perfil disponível ou aguarde o cadastro oficial dos índices deste concurso."}
        </p>
      </div>
    );
  }

  if (type === "no_tests") {
    return (
      <div className="p-8 sm:p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto my-8">
        <div className="w-14 h-14 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-400 mx-auto">
          <Activity className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-white">Nenhum teste físico cadastrado</h3>
        <p className="text-xs text-gray-400 leading-relaxed">
          {message || "Não foram encontrados testes físicos cadastrados para este perfil de edital."}
        </p>
      </div>
    );
  }

  if (type === "error") {
    return (
      <div className="p-8 sm:p-12 text-center rounded-3xl bg-[#0F172A] border border-red-500/30 space-y-4 max-w-lg mx-auto my-8">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-white">Ocorreu um erro ao carregar os dados</h3>
        <p className="text-xs text-red-300 leading-relaxed">
          {message || "Não foi possível carregar as informações do Centro TAF. Tente novamente."}
        </p>
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="px-4 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-bold text-white hover:bg-gray-800 transition"
          >
            {actionLabel || "Tentar Novamente"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="p-8 sm:p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto my-8">
      <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
        <Dumbbell className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-white">Nenhum registro de atividade física</h3>
      <p className="text-xs text-gray-400 leading-relaxed">
        {message || "Você ainda não registrou nenhum desempenho para os testes físicos deste edital. Registre seu primeiro resultado para acompanhar sua evolução e distância calculada até os índices oficiais."}
      </p>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-lg shadow-amber-950/40"
        >
          <Plus className="w-4 h-4" />
          <span>{actionLabel || "Registrar Desempenho"}</span>
        </button>
      )}
    </div>
  );
}
