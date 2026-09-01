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
    // Carregar estado salvo do sidebar
    const savedSidebar = localStorage.getItem("bravura_sidebar_collapsed");
    if (savedSidebar !== null) {
      setSidebarCollapsed(savedSidebar === "true");
    }

    // Carregar preferência local em cache (fallback otimista)
    const localExam = localStorage.getItem("bravura_target_exam") as TargetExamId | null;
    if (localExam) {
      setTargetExam(localExam);
    }

    // Buscar dados do usuário logado e registro em public.users
    const fetchUserAndProfile = async () => {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();

        if (authUser) {
          // Busca o perfil público persistido no banco
          const { data: dbProfile } = await supabase
            .from("users")
            .select("id, name, email, phone, avatar_url, role, target_exam")
            .eq("id", authUser.id)
            .maybeSingle();

          const resolvedName =
            dbProfile?.name ||
            authUser.user_metadata?.name ||
            authUser.email?.split("@")[0] ||
            "Aluno";

          const resolvedExam =
            (dbProfile?.target_exam as TargetExamId) ||
            (authUser.user_metadata?.target_exam as TargetExamId) ||
            localExam;

          if (resolvedExam) {
            setTargetExam(resolvedExam);
            localStorage.setItem("bravura_target_exam", resolvedExam);
          } else {
            // Primeiro acesso sem concurso-alvo: abre onboarding
            setTargetExamModalOpen(true);
          }

          setUserProfile({
            id: authUser.id,
            email: authUser.email || "",
            name: resolvedName,
            role: dbProfile?.role || "student",
            target_exam: resolvedExam || undefined,
            avatar_url: dbProfile?.avatar_url,
          });

          // Se o perfil em public.users ainda não tiver sido sincronizado, garante a inserção
          if (!dbProfile) {
            await supabase.from("users").upsert({
              id: authUser.id,
              name: resolvedName,
              email: authUser.email || "",
              role: "student",
              target_exam: resolvedExam || "ESA",
            });
          }
        } else {
          // Se não há usuário autenticado e não há cache local, solicita onboarding
          if (!localExam) {
            setTargetExamModalOpen(true);
          }
        }
      } catch (err) {
        console.error("Erro ao sincronizar perfil do usuário:", err);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchUserAndProfile();
  }, []);

  const handleToggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem("bravura_sidebar_collapsed", String(newState));
  };

  const handleSelectExam = async (examId: TargetExamId) => {
    setTargetExam(examId);
    localStorage.setItem("bravura_target_exam", examId);
    setTargetExamModalOpen(false);

    // Persistência real no banco de dados
    if (userProfile?.id) {
      setUserProfile((prev) => (prev ? { ...prev, target_exam: examId } : null));

      try {
        await supabase
          .from("users")
          .update({ target_exam: examId })
          .eq("id", userProfile.id);
      } catch (err) {
        console.error("Erro ao persistir target_exam no banco:", err);
      }
    }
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
