"use client";

import { TafProfile } from "@/types/taf";
import { Dumbbell, Plus, Shield, CheckCircle2 } from "lucide-react";

interface TafHeaderProps {
  currentProfile: TafProfile | null;
  profiles: TafProfile[];
  onSelectProfile: (profileId: string) => void;
  onOpenRecordModal: () => void;
  criteriaMetCount: number;
  totalTests: number;
}

export function TafHeader({
  currentProfile,
  profiles,
  onSelectProfile,
  onOpenRecordModal,
  criteriaMetCount,
  totalTests,
}: TafHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-800">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
          <Dumbbell className="w-3.5 h-3.5" />
          <span>Centro de Acompanhamento TAF</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Exame de Aptidão Física (TAF)
        </h1>
        <p className="text-xs sm:text-sm text-gray-400">
          Acompanhe seu desempenho físico real e a distância calculada até os índices do edital.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Seletor de Perfil / Edital (quando houver perfis cadastrados) */}
        {profiles.length > 0 && (
          <div className="flex items-center gap-2 bg-[#0F172A] border border-gray-800 p-1.5 rounded-2xl">
            <Shield className="w-4 h-4 text-gray-400 ml-2" />
            <select
              value={currentProfile?.id || ""}
              onChange={(e) => onSelectProfile(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-bold text-white focus:outline-none pr-3 py-1 cursor-pointer"
              aria-label="Selecionar edital ou perfil de TAF"
            >
              <option value="" disabled className="bg-gray-900 text-gray-400">
                Selecione um edital/perfil
              </option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id} className="bg-gray-900 text-white">
                  {p.edital ? `${p.edital} · ` : ""}{p.profile_name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Resumo de Metas */}
        {totalTests > 0 && (
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {criteriaMetCount} de {totalTests} metas atingidas
            </span>
          </div>
        )}

        {/* Botão de Registro (habilitado apenas se houver perfil e testes) */}
        {totalTests > 0 && (
          <button
            type="button"
            onClick={onOpenRecordModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs sm:text-sm font-extrabold transition shadow-lg shadow-amber-950/40"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Desempenho</span>
          </button>
        )}
      </div>
    </div>
  );
}
