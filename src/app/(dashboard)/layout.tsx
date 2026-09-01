"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { TargetExamModal } from "@/components/onboarding/TargetExamModal";
import { createClient } from "@/lib/supabase/client";
import { TargetExamId, UserProfile } from "@/types";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [targetExam, setTargetExam] = useState<TargetExamId | null>(null);
  const [targetExamModalOpen, setTargetExamModalOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Carregar preferência salva de concurso-alvo
    const savedExam = localStorage.getItem("bravura_target_exam") as TargetExamId | null;
    if (savedExam) {
      setTargetExam(savedExam);
    } else {
      // Abre modal de onboarding se for primeira vez
      setTargetExamModalOpen(true);
    }

    // Carregar estado do sidebar
    const savedSidebar = localStorage.getItem("bravura_sidebar_collapsed");
    if (savedSidebar !== null) {
      setSidebarCollapsed(savedSidebar === "true");
    }

    // Buscar dados do usuário logado
    const fetchUser = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setUserProfile({
            id: user.id,
            email: user.email || "",
            name: user.user_metadata?.name || user.email?.split("@")[0] || "Aluno",
            role: "student",
            target_exam: savedExam || undefined,
          });
        }
      } catch (err) {
        console.error("Erro ao carregar usuário:", err);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchUser();
  }, []);

  const handleToggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem("bravura_sidebar_collapsed", String(newState));
  };

  const handleSelectExam = (examId: TargetExamId) => {
    setTargetExam(examId);
    localStorage.setItem("bravura_target_exam", examId);
    setTargetExamModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-gray-100 flex flex-col md:flex-row antialiased">
      {/* Sidebar Desktop */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
        activePlanName="Combo Forças Armadas"
      />

      {/* Conteúdo Principal + Header */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          user={userProfile}
          targetExam={targetExam}
          onOpenTargetExamModal={() => setTargetExamModalOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-8">
          {children}
        </main>
      </div>

      {/* Navegação Mobile Inferior */}
      <MobileNav />

      {/* Modal de Concurso-Alvo (Onboarding ou Troca) */}
      <TargetExamModal
        isOpen={targetExamModalOpen}
        onClose={() => setTargetExamModalOpen(false)}
        currentExam={targetExam}
        onSelectExam={handleSelectExam}
        isDismissable={targetExam !== null}
      />
    </div>
  );
}
