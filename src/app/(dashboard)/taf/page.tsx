"use client";

import { useState, useEffect, useCallback } from "react";
import { TafProfile, TafDashboardViewModel } from "@/types/taf";
import { getAllTafProfiles } from "@/lib/taf/repository";
import { loadTafDashboardData } from "@/lib/taf/application";
import { TafHeader } from "@/components/taf/TafHeader";
import { TafTestCard } from "@/components/taf/TafTestCard";
import { TafResultModal } from "@/components/taf/TafResultModal";
import { TafEmptyState } from "@/components/taf/TafEmptyState";
import { Loader2, Info } from "lucide-react";

export default function TAFPage() {
  const [profiles, setProfiles] = useState<TafProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [viewModel, setViewModel] = useState<TafDashboardViewModel | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Controle do Modal de Registro Manual
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedTestIdForModal, setSelectedTestIdForModal] = useState<string | undefined>(undefined);

  // Carrega lista de perfis disponíveis via repositório
  useEffect(() => {
    async function initProfiles() {
      try {
        const dbProfiles = await getAllTafProfiles();
        setProfiles(dbProfiles);

        if (dbProfiles.length > 0) {
          setSelectedProfileId(dbProfiles[0].id);
        }
      } catch (err) {
        console.error("Erro ao carregar perfis de TAF:", err);
      }
    }

    initProfiles();
  }, []);

  // Carrega os dados do dashboard através da camada de aplicação
  const refreshData = useCallback(async () => {
    if (!selectedProfileId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Carrega os dados agregados via camada de aplicação (sem queries diretas na UI)
      const data = await loadTafDashboardData("", undefined, selectedProfileId);
      setViewModel(data);
    } catch (err: any) {
      console.error("Erro ao carregar dados do Centro TAF:", err);
      setErrorMessage(err.message || "Não foi possível carregar os testes do TAF.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedProfileId]);

  useEffect(() => {
    if (selectedProfileId) {
      refreshData();
    }
  }, [selectedProfileId, refreshData]);

  const handleOpenRecordModal = (testId?: string) => {
    setSelectedTestIdForModal(testId);
    setIsModalOpen(true);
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

      {/* Banner Informativo de Transparência Semântica */}
      <div className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 flex items-start gap-3 text-xs text-gray-400">
        <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          O <strong>Bravura</strong> registra e analisa os resultados declarados pelo aluno em relação aos índices do edital.
          Esses dados são de <strong>origem manual</strong> e não constituem medição presencial, avaliação médica ou validação oficial do concurso.
        </p>
      </div>

      {/* Conteúdo Principal */}
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          <span className="text-sm font-medium">Carregando perfil e histórico do TAF...</span>
        </div>
      ) : errorMessage ? (
        <TafEmptyState type="error" message={errorMessage} onAction={refreshData} />
      ) : !viewModel?.profile ? (
        <TafEmptyState
          type="no_profile"
          message={
            profiles.length === 0
              ? "Nenhum perfil de edital militar está configurado no momento."
              : "Selecione um edital/perfil no cabeçalho acima para visualizar os testes físicos."
          }
        />
      ) : viewModel.tests.length === 0 ? (
        <TafEmptyState type="no_tests" />
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {viewModel.tests.map((summary) => (
            <TafTestCard
              key={summary.test.id}
              summary={summary}
              onOpenRecordModal={(testId) => handleOpenRecordModal(testId)}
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
