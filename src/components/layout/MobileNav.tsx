"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  BrainCircuit,
  Menu,
  X,
  FileEdit,
  Activity,
  BarChart3,
  User,
  LogOut,
  Shield,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const mainTabs = [
    {
      title: "Início",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Cursos",
      href: "/cursos",
      icon: BookOpen,
    },
    {
      title: "Provas",
      href: "/provas",
      icon: FileCheck2,
    },
    {
      title: "IA 24/7",
      href: "/ia",
      icon: BrainCircuit,
    },
  ];

  const drawerItems = [
    {
      title: "Oficina de Redação",
      href: "/redacao",
      icon: FileEdit,
      description: "Correção em 5 competências",
    },
    {
      title: "Centro TAF 12 Semanas",
      href: "/taf",
      icon: Activity,
      description: "Periodização de treinos físicos",
    },
    {
      title: "Desempenho & Raio-X",
      href: "/desempenho",
      icon: BarChart3,
      description: "Métricas e incidência do edital",
    },
    {
      title: "Meu Perfil & Assinatura",
      href: "/perfil",
      icon: User,
      description: "Dados e gerenciamento de plano",
    },
  ];

  const handleSignOut = async () => {
    setDrawerOpen(false);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* Drawer Mobile (Menu 'Mais') */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0F172A] border-t border-gray-800 rounded-t-3xl p-6 pb-24 max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-none">
                    Mais Recursos
                  </h3>
                  <span className="text-[10px] text-amber-400 font-semibold uppercase">
                    Bravura Militar
                  </span>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white bg-gray-900 border border-gray-800"
                aria-label="Fechar Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {drawerItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition ${
                      isActive
                        ? "bg-amber-500/10 border-amber-500/40 text-amber-300"
                        : "bg-gray-900/80 border-gray-800/80 text-gray-200 hover:bg-gray-800"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center text-amber-400 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        {item.title}
                      </div>
                      <div className="text-xs text-gray-400">
                        {item.description}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-gray-800">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-xs hover:bg-red-500/20 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Encerrar Sessão</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Bar Fixa */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-[#0F172A]/95 backdrop-blur border-t border-gray-800/90 z-40 px-2 flex items-center justify-around select-none">
        {mainTabs.map((tab) => {
          const isActive =
            pathname === tab.href ||
            (tab.href !== "/dashboard" && pathname.startsWith(tab.href));
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center w-14 h-full py-1 transition-all ${
                isActive
                  ? "text-amber-400 font-bold scale-105"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-amber-400" : "text-gray-400"}`} />
              <span className="text-[10px] mt-1 leading-none tracking-tight">
                {tab.title}
              </span>
            </Link>
          );
        })}

        {/* Botão Menu / Mais */}
        <button
          type="button"
          onClick={() => setDrawerOpen(!drawerOpen)}
          className={`flex flex-col items-center justify-center w-14 h-full py-1 transition-all ${
            drawerOpen
              ? "text-amber-400 font-bold"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <Menu className="w-5 h-5 text-gray-400" />
          <span className="text-[10px] mt-1 leading-none tracking-tight">
            Mais
          </span>
        </button>
      </nav>
    </>
  );
}
