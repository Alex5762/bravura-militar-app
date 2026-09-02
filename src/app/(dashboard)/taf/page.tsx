"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { TafProfile, TafDashboardViewModel } from "@/types/taf";
import { getAllTafProfiles } from "@/lib/taf/repository";
import { loadTafDashboardData } from "@/lib/taf/application";
import { TafHeader } from "@/components/taf/TafHeader";
import { TafTestCard } from "@/components/taf/TafTestCard";
import { TafResultModal } from "@/components/taf/TafResultModal";
import { TafEmptyState } from "@/components/taf/TafEmptyState";
import { Loader2, Info } from "lucide-react";

export default function TAFPage() {
  const supabase = createClient();
  const [profiles, setProfiles] = useState<TafProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [viewModel, setViewModel] = useState<TafDashboardViewModel | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Controle do Modal de Registro
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedTestIdForModal, setSelectedTestIdForModal] = useState<string | undefined>(undefined);

  // Carrega lista de perfis disponíveis
  useEffect(() => {
    async function initProfiles() {
      try {
        const dbProfiles = await getAllTafProfiles();
        setProfiles(dbProfiles);

        // Busca preferência do usuário (concurso alvo)
        const {
          data: { user },
        } = await supabase.auth.getUser();

        let initialProfileId = dbProfiles[0]?.id || "";
        if (user) {
          const { data: userProfile } = await supabase
            .from("users")
            .select("target_exam")
            .eq("id", user.id)
            .maybeSingle();

          if (userProfile?.target_exam) {
            const matched = dbProfiles.find(
              (p) => p.target_exam === userProfile.target_exam
            );
            if (matched) initialProfileId = matched.id;
          }
        }

        setSelectedProfileId(initialProfileId);
      } catch (err) {
        console.error("Erro ao inicializar perfis de TAF:", err);
      }
    }

    initProfiles();
  }, []);

  // Carrega os dados do dashboard quando o perfil selecionado mudar
  const refreshData = useCallback(async () => {
    if (!selectedProfileId && profiles.length === 0) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const data = await loadTafDashboardData(
        user?.id || "",
        undefined,
        selectedProfileId || profiles[0]?.id
      );

      setViewModel(data);
    } catch (err: any) {
      console.error("Erro ao carregar dados do Centro TAF:", err);
      setErrorMessage(err.message || "Não foi possível carregar os testes do TAF.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedProfileId, profiles]);

  useEffect(() => {
    if (selectedProfileId) {
      refreshData();
    }
  }, [selectedProfileId, refreshData]);

  const handleOpenRecordModal = (testId?: string) => {
    setSelectedTestIdForModal(testId);
    setIsModalOpen(true);
  };

  const handleDeleteResult = async (resultId: string) => {
    try {
      const response = await fetch(`/api/taf/results?id=${resultId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Falha ao remover resultado.");
      }
      await refreshData();
    } catch (err: any) {
      alert(err.message || "Erro ao excluir registro.");
    }
  };

  const availableTests = viewModel?.tests.map((t) => t.test) || [];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Cabeçalho */}
      <TafHeader
        currentProfile={viewModel?.profile || null}
        profiles={profiles}
        onSelectProfile={(id) => setSelectedProfileId(id)}
        onOpenRecordModal={() => handleOpenRecordModal()}
        criteriaMetCount={viewModel?.criteriaMetCount || 0}
        totalTests={viewModel?.totalTests || 0}
      />

      {/* Banner Informativo de Transparência */}
      <div className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 flex items-start gap-3 text-xs text-gray-400">
        <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          O <strong>Centro TAF</strong> é uma ferramenta de acompanhamento do seu progresso real em relação ao índice oficial do edital.
          Os resultados inseridos são de <strong>origem manual</strong> e servem para calcular seu gap até a linha de corte e sua trajetória de evolução física.
        </p>
      </div>

      {/* Conteúdo Principal */}
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          <span className="text-sm font-medium">Carregando índice oficial e histórico do TAF...</span>
        </div>
      ) : errorMessage ? (
        <TafEmptyState type="error" message={errorMessage} onAction={refreshData} />
      ) : !viewModel?.profile ? (
        <TafEmptyState type="no_profile" />
      ) : viewModel.tests.length === 0 ? (
        <TafEmptyState type="no_tests" />
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {viewModel.tests.map((summary) => (
            <TafTestCard
              key={summary.test.id}
              summary={summary}
              onOpenRecordModal={(testId) => handleOpenRecordModal(testId)}
              onDeleteResult={handleDeleteResult}
            />
          ))}
        </div>
      )}

      {/* Modal de Registro Manual */}
      {isModalOpen && availableTests.length > 0 && (
        <TafResultModal
          tests={availableTests}
          initialTestId={selectedTestIdForModal}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => refreshData()}
        />
      )}
    </div>
  );
}
