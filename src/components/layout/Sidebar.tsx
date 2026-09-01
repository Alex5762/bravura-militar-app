"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Shield,
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  BrainCircuit,
  FileEdit,
  Activity,
  BarChart3,
  User,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Zap,
  RotateCcw,
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activePlanName?: string;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  activePlanName = "Plano Aluno",
}: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Cursos & Trilhas",
      href: "/cursos",
      icon: BookOpen,
      badge: "Edital",
    },
    {
      title: "Provas & Simulados",
      href: "/provas",
      icon: FileCheck2,
    },
    {
      title: "Caderno de Erros",
      href: "/erros",
      icon: RotateCcw,
      badge: "Auto",
    },
    {
      title: "Flashcards SRS",
      href: "/flashcards",
      icon: BrainCircuit,
      badge: "Anki",
    },
    {
      title: "IA Assistente 24/7",
      href: "/ia",
      icon: Sparkles,
      badge: "IA",
    },
    {
      title: "Oficina de Redação",
      href: "/redacao",
      icon: FileEdit,
    },
    {
      title: "Centro TAF",
      href: "/taf",
      icon: Activity,
    },
    {
      title: "Desempenho & Raio-X",
      href: "/desempenho",
      icon: BarChart3,
    },
    {
      title: "Meu Perfil",
      href: "/perfil",
      icon: User,
    },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col border-r border-gray-800/80 bg-[#0F172A] z-40 transition-all duration-300 select-none ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Header com Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800/80">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 overflow-hidden group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-105 transition">
            <Shield className="w-5 h-5" />
          </div>
          {!collapsed && (
            <div className="animate-in fade-in duration-200">
              <span className="font-black tracking-wider text-base text-white block leading-none">
                BRAVURA
              </span>
              <span className="text-[9px] text-amber-400 font-bold tracking-widest uppercase">
                Militar
              </span>
            </div>
          )}
        </Link>

        {/* Botão de Colapso */}
        <button
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expandir barra lateral" : "Recolher barra lateral"}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800/80 transition"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Lista de Navegação */}
      <div className="flex-1 py-4 px-3 overflow-y-auto space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.title : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition duration-150 group relative ${
                isActive
                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-sm"
                  : "text-gray-400 hover:text-gray-100 hover:bg-gray-800/50"
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 transition ${
                  isActive
                    ? "text-amber-400"
                    : "text-gray-400 group-hover:text-gray-200"
                }`}
              />

              {!collapsed && (
                <div className="flex items-center justify-between flex-1 truncate animate-in fade-in duration-200">
                  <span className="truncate">{item.title}</span>
                  {item.badge && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}

              {/* Indicador de rota ativa */}
              {isActive && (
                <div className="absolute left-0 top-2 bottom-2 w-1 bg-amber-400 rounded-r-full" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Card Inferior do Plano (quando expandido) */}
      {!collapsed && (
        <div className="p-3 m-3 rounded-xl bg-gradient-to-br from-gray-900 via-gray-900/90 to-[#0A192F] border border-gray-800 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 mb-1">
            <Zap className="w-3.5 h-3.5 fill-amber-400" />
            <span>Assinatura Ativa</span>
          </div>
          <p className="text-xs font-semibold text-white truncate">
            {activePlanName}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Acesso completo e IA ilimitada
          </p>
        </div>
      )}
    </aside>
  );
}
