"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { EssayTheme, Essay } from "@/types";
import { ThemeCatalog } from "@/components/essays/ThemeCatalog";
import { EssayHistoryList } from "@/components/essays/EssayHistoryList";
import { PenTool, Sparkles, Award, FileText, CheckCircle2, Loader2 } from "lucide-react";

export default function RedacaoPage() {
  const supabase = createClient();
  const [themes, setThemes] = useState<EssayTheme[]>([]);
  const [essays, setEssays] = useState<Essay[]>([]);
  const [activeTab, setActiveTab] = useState<"themes" | "history">("themes");
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<{ totalEvaluated: number; avgScore: number }>({
    totalEvaluated: 0,
    avgScore: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // 1. Busca Temas Ativos
        const { data: dbThemes } = await supabase
          .from("essay_themes")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: true });

        if (dbThemes) {
          setThemes(dbThemes);
        }

        // 2. Busca Redações do Aluno
        if (user) {
          const { data: dbEssays } = await supabase
            .from("essays")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

          if (dbEssays) {
            setEssays(dbEssays);
            const evaluated = dbEssays.filter((e) => e.status === "evaluated");
            const total = evaluated.length;
            const avg =
              total > 0
                ? evaluated.reduce((acc, e) => acc + (e.final_score || 0), 0) / total
                : 0;
            setStats({ totalEvaluated: total, avgScore: Number(avg.toFixed(1)) });
          }
        }
      } catch (err) {
        console.error("Erro ao carregar dados da oficina de redação:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <span className="text-sm font-medium">Carregando temas oficiais e histórico...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Oficina de Redação com IA Militar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Oficina de Redação & Espelho Oficial
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Treine na folha pautada padrão da banca e receba sua nota nas 5 Competências em 10 segundos.
          </p>
        </div>

        {/* Resumo do Aluno */}
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-gray-500 uppercase font-black block">
                Redações
              </span>
              <span className="text-sm font-extrabold text-white">
                {stats.totalEvaluated} corrigidas
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0F172A] border border-gray-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-gray-500 uppercase font-black block">
                Média Geral
              </span>
              <span className="text-sm font-extrabold text-amber-400">
                {stats.avgScore > 0 ? stats.avgScore.toFixed(1) : "—"} / 10
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navegação entre Abas */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#0F172A] border border-gray-800 max-w-sm">
        <button
          onClick={() => setActiveTab("themes")}
          className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
            activeTab === "themes"
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950/40"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Temas Disponíveis ({themes.length})
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
            activeTab === "history"
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950/40"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Meu Histórico ({essays.length})
        </button>
      </div>

      {/* Conteúdo da Aba */}
      {activeTab === "themes" ? (
        <ThemeCatalog themes={themes} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Histórico de Redações Submetidas</h2>
            <span className="text-xs text-gray-400">{essays.length} redações registradas</span>
          </div>
          <EssayHistoryList essays={essays} />
        </div>
      )}
    </div>
  );
}
