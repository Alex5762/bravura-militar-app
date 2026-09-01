"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Essay } from "@/types";
import { EssayScoreCard } from "@/components/essays/EssayScoreCard";
import { RubricBreakdown } from "@/components/essays/RubricBreakdown";
import { ParagraphFeedback } from "@/components/essays/ParagraphFeedback";
import { RewriteSuggestions } from "@/components/essays/RewriteSuggestions";
import { ArrowLeft, Loader2, AlertCircle, PenTool, Sparkles } from "lucide-react";

export default function RedacaoResultadoPage() {
  const params = useParams();
  const essayId = params?.essayId as string;
  const supabase = createClient();

  const [essay, setEssay] = useState<Essay | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!essayId) return;

    const fetchEssay = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setEssay(null);
          return;
        }

        const { data: dbEssay, error } = await supabase
          .from("essays")
          .select("*")
          .eq("id", essayId)
          .eq("user_id", user.id)
          .maybeSingle();

        if (error || !dbEssay) {
          console.error("Redação não encontrada:", error);
          setEssay(null);
        } else {
          setEssay(dbEssay);
        }
      } catch (err) {
        console.error("Erro ao carregar avaliação da redação:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEssay();
  }, [essayId]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <span className="text-sm font-medium">Carregando espelho de correção oficial...</span>
      </div>
    );
  }

  if (!essay || !essay.scores || !essay.feedback_detailed) {
    return (
      <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto mt-12 animate-in fade-in">
        <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Avaliação não encontrada</h2>
        <p className="text-xs text-gray-400">
          Esta redação ainda não foi corrigida pela banca ou não foi localizada.
        </p>
        <Link
          href="/redacao"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-bold text-emerald-400 hover:bg-gray-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Hub de Redação</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header & Voltar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <Link
          href="/redacao"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Hub de Redação</span>
        </Link>

        {essay.theme_id && (
          <Link
            href={`/redacao/nova?themeId=${essay.theme_id}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-950/30"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Reescrever com as Correções</span>
          </Link>
        )}
      </div>

      {/* 1. Score Card Principal (Notas C1-C5 e Total) */}
      <EssayScoreCard
        finalScore={essay.final_score || 0}
        scores={essay.scores}
        targetExam={essay.target_exam}
      />

      {/* 2. Parecer e Pontos Fortes/Fracos */}
      <RubricBreakdown feedback={essay.feedback_detailed} />

      {/* 3. Análise Parágrafo a Parágrafo */}
      <ParagraphFeedback
        analysis={essay.feedback_detailed.paragraph_analysis}
        essayContent={essay.content}
      />

      {/* 4. Sugestões de Reescrita em Norma Culta Militar */}
      {essay.feedback_detailed.rewrite_suggestions &&
        essay.feedback_detailed.rewrite_suggestions.length > 0 && (
          <RewriteSuggestions
            suggestions={essay.feedback_detailed.rewrite_suggestions}
          />
        )}
    </div>
  );
}
