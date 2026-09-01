"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TargetExamId, UserProfile } from "@/types";
import { TARGET_EXAMS, getInitials } from "@/lib/utils";
import {
  Crosshair,
  Bell,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  Shield,
  CreditCard,
  Settings,
} from "lucide-react";

interface HeaderProps {
  user: UserProfile | null;
  targetExam: TargetExamId | null;
  onOpenTargetExamModal: () => void;
}

export function Header({
  user,
  targetExam,
  onOpenTargetExamModal,
}: HeaderProps) {
  const router = useRouter();
  const supabase = createClient();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const currentExamInfo = TARGET_EXAMS.find((e) => e.id === targetExam) || TARGET_EXAMS[0];

  // Fechar dropdowns ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileDropdownOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="h-16 border-b border-gray-800/80 bg-[#0F172A]/90 backdrop-blur sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
      {/* Lado Esquerdo: Concurso-Alvo Ativo */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenTargetExamModal}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:border-amber-400/60 hover:bg-amber-500/15 transition group"
        >
          <div className="w-6 h-6 rounded-md bg-amber-500 text-gray-950 flex items-center justify-center font-black text-xs">
            <Crosshair className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <div className="text-[10px] text-amber-400/80 font-bold uppercase tracking-wider leading-none">
              Foco Atual
            </div>
            <div className="text-xs sm:text-sm font-bold text-white group-hover:text-amber-300 transition flex items-center gap-1 leading-tight">
              <span>{currentExamInfo.shortName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-amber-400 group-hover:translate-y-0.5 transition" />
            </div>
          </div>
        </button>
      </div>

      {/* Lado Direito: Notificações & Perfil do Aluno */}
      <div className="flex items-center gap-3">
        {/* Notificações */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-label="Notificações"
            className="w-10 h-10 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:border-gray-700 transition relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          </button>

          {/* Popover Notificações */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#111827] border border-gray-800 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-gray-800">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Notificações
                </span>
                <span className="text-[10px] text-amber-400 font-semibold">
                  1 nova
                </span>
              </div>
              <div className="py-3 space-y-2.5">
                <div className="p-2.5 rounded-xl bg-gray-900/80 border border-gray-800/80 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">
                      Bem-vindo à Bravura Militar!
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Configure seu concurso-alvo e inicie a trilha de aulas e simulados.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dropdown do Perfil */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition group"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-600 text-gray-950 font-black text-xs flex items-center justify-center shadow-sm">
              {getInitials(user?.name || "Aluno")}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-white group-hover:text-amber-300 transition truncate max-w-[120px]">
                {user?.name || "Aluno"}
              </div>
              <div className="text-[10px] text-gray-400 truncate max-w-[120px]">
                {user?.email || "aluno@bravura.com"}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover:text-white transition hidden sm:block" />
          </button>

          {/* Menu Suspenso */}
          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#111827] border border-gray-800 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in-50 duration-150">
              <div className="px-4 py-2.5 border-b border-gray-800 sm:hidden">
                <p className="text-xs font-bold text-white truncate">
                  {user?.name || "Aluno"}
                </p>
                <p className="text-[11px] text-gray-400 truncate">
                  {user?.email || "aluno@bravura.com"}
                </p>
              </div>

              <Link
                href="/perfil"
                onClick={() => setProfileDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-gray-800/60 transition"
              >
                <User className="w-4 h-4 text-gray-400" />
                <span>Meu Perfil</span>
              </Link>

              <Link
                href="/perfil"
                onClick={() => setProfileDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-gray-800/60 transition"
              >
                <CreditCard className="w-4 h-4 text-gray-400" />
                <span>Gerenciar Assinatura</span>
              </Link>

              <div className="my-1 border-t border-gray-800" />

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 transition text-left"
              >
                <LogOut className="w-4 h-4 text-red-400" />
                <span>Sair da Plataforma</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
