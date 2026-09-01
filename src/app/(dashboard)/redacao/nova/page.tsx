"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { EssayTheme, Essay } from "@/types";
import { EssayEditor } from "@/components/essays/EssayEditor";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";

function NovaRedacaoContent() {
  const searchParams = useSearchParams();
  const themeId = searchParams.get("themeId");
  const supabase = createClient();

  const [theme, setTheme] = useState<EssayTheme | null>(null);
  const [draftEssay, setDraftEssay] = useState<Essay | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchThemeAndDraft = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // 1. Busca o Tema
        let query = supabase.from("essay_themes").select("*");
        if (themeId) {
          query = query.eq("id", themeId);
        } else {
          query = query.eq("is_active", true).limit(1);
        }

        const { data: dbThemes } = await query;
        if (dbThemes && dbThemes.length > 0) {
          setTheme(dbThemes[0]);

          // 2. Busca Rascunho se existir para esse tema
          if (user) {
            const { data: draft } = await supabase
              .from("essays")
              .select("*")
              .eq("user_id", user.id)
              .eq("theme_id", dbThemes[0].id)
              .eq("status", "draft")
              .maybeSingle();

            if (draft) setDraftEssay(draft);
          }
        }
      } catch (err) {
        console.error("Erro ao carregar tema para redação:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchThemeAndDraft();
  }, [themeId]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <span className="text-sm font-medium">Preparando folha de redação oficial...</span>
      </div>
    );
  }

  if (!theme) {
    return (
      <div className="p-12 text-center rounded-3xl bg-[#0F172A] border border-gray-800 space-y-4 max-w-lg mx-auto mt-12">
        <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Tema não encontrado</h2>
        <p className="text-xs text-gray-400">
          O tema de redação selecionado não está disponível.
        </p>
        <Link
          href="/redacao"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-bold text-emerald-400 hover:bg-gray-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar aos Temas</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/redacao"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Hub de Redação</span>
        </Link>
      </div>

      <EssayEditor theme={theme} initialEssay={draftEssay} />
    </div>
  );
}

export default function NovaRedacaoPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          <span className="text-sm font-medium">Carregando folha de redação...</span>
        </div>
      }
    >
      <NovaRedacaoContent />
    </Suspense>
  );
}
