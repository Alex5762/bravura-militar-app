"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TARGET_EXAMS, getInitials } from "@/lib/utils";
import { TargetExamId, UserProfile } from "@/types";
import {
  User,
  Mail,
  Shield,
  CreditCard,
  LogOut,
  Crosshair,
  CheckCircle2,
  Lock,
  Sparkles,
} from "lucide-react";

export default function PerfilPage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [targetExam, setTargetExam] = useState<TargetExamId>("ESA");

  useEffect(() => {
    const savedExam = localStorage.getItem("bravura_target_exam") as TargetExamId | null;
    if (savedExam) {
      setTargetExam(savedExam);
    }

    const fetchUser = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (authUser) {
        const { data: dbProfile } = await supabase
          .from("users")
          .select("name, target_exam, role, avatar_url")
          .eq("id", authUser.id)
          .maybeSingle();

        const resolvedExam =
          (dbProfile?.target_exam as TargetExamId) ||
          (authUser.user_metadata?.target_exam as TargetExamId) ||
          savedExam ||
          "ESA";

        setTargetExam(resolvedExam);

        setUser({
          id: authUser.id,
          email: authUser.email || "",
          name: dbProfile?.name || authUser.user_metadata?.name || authUser.email?.split("@")[0] || "Aluno",
          role: dbProfile?.role || "student",
          target_exam: resolvedExam,
          avatar_url: dbProfile?.avatar_url,
        });
      }
    };

    fetchUser();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const currentExamInfo = TARGET_EXAMS.find((e) => e.id === targetExam) || TARGET_EXAMS[0];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Meu Perfil & Configurações
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Gerencie seus dados de acesso, preferências de estudo e assinatura.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card do Usuário */}
        <div className="p-6 rounded-3xl bg-[#0F172A] border border-gray-800 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-400 to-yellow-600 text-gray-950 font-black text-2xl flex items-center justify-center shadow-lg shadow-amber-500/10 mb-4">
            {getInitials(user?.name || "Aluno")}
          </div>
          <h2 className="text-lg font-bold text-white">
            {user?.name || "Aluno Bravura"}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {user?.email || "aluno@bravura.com"}
          </p>

          <div className="mt-4 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold inline-flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span>Aluno Ativo</span>
          </div>

          <div className="w-full mt-6 pt-6 border-t border-gray-800/80">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair da Conta</span>
            </button>
          </div>
        </div>

        {/* Detalhes de Estudo e Plano */}
        <div className="md:col-span-2 space-y-6">
          {/* Foco de Concurso */}
          <div className="p-6 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Crosshair className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Concurso-Alvo Selecionado
                  </h3>
                  <span className="text-xs text-gray-400">
                    Direcionamento das aulas e simulados
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-white text-base">
                  {currentExamInfo.name} ({currentExamInfo.shortName})
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {currentExamInfo.organization}
                </div>
              </div>
              <div className="px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs">
                Ativo
              </div>
            </div>
          </div>

          {/* Plano de Assinatura */}
          <div className="p-6 rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Plano de Acesso
                  </h3>
                  <span className="text-xs text-gray-400">
                    Gerenciamento da mensalidade
                  </span>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Ativo
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-gray-900 border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-bold text-white text-base">
                  Combo Forças Armadas
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  R$ 67,00 / mês · Acesso completo e sem fidelidade
                </div>
              </div>
              <div className="text-xs text-amber-400 font-semibold">
                Integração Stripe (Bloco 6)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
