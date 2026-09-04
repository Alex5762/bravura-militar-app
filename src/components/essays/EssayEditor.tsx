"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { EssayTheme, Essay } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { formatDuration } from "@/lib/utils";
import {
  PenTool,
  Clock,
  BookOpen,
  Send,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Loader2,
  ChevronRight,
  Shield,
} from "lucide-react";

interface EssayEditorProps {
  theme: EssayTheme;
  initialEssay?: Essay | null;
}

export function EssayEditor({ theme, initialEssay }: EssayEditorProps) {
  const router = useRouter();
  const supabase = createClient();

  const [content, setContent] = useState<string>(initialEssay?.content || "");
  const [lineCount, setLineCount] = useState<number>(initialEssay?.line_count || 0);
  const [wordCount, setWordCount] = useState<number>(0);
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);
  const [isMotivatingDrawerOpen, setIsMotivatingDrawerOpen] = useState<boolean>(false);
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionStep, setSubmissionStep] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Calcula contagem de linhas e palavras
  useEffect(() => {
    const rawLines = content.split("\n");
    let calculatedLines = 0;
    for (const l of rawLines) {
      if (l.trim().length === 0) {
        calculatedLines += 1;
      } else {
        // Estima quebra visual a cada ~75 caracteres
        calculatedLines += Math.max(1, Math.ceil(l.length / 75));
      }
    }
    setLineCount(calculatedLines);

    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    setWordCount(words);
  }, [content]);

  // Cronômetro da redação
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Salvar Rascunho
  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    setErrorMessage(null);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setErrorMessage("Você precisa estar autenticado para salvar o rascunho.");
        return;
      }

      if (initialEssay?.id) {
        await supabase
          .from("essays")
          .update({
            content,
            line_count: lineCount,
            updated_at: new Date().toISOString(),
          })
          .eq("id", initialEssay.id);
      } else {
        await supabase.from("essays").insert({
          user_id: user.id,
          theme_id: theme.id,
          theme_title: theme.title,
          target_exam: theme.target_exam,
          content,
          line_count: lineCount,
          status: "draft",
        });
      }
    } catch (err) {
      console.error("Erro ao salvar rascunho:", err);
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Enviar para Correção Oficial com IA
  const handleSubmitEvaluation = async () => {
    if (lineCount < theme.min_lines) {
      setErrorMessage(
        `Sua redação tem ${lineCount} linhas. O edital militar exige o mínimo de ${theme.min_lines} linhas.`
      );
      return;
    }
    if (lineCount > theme.max_lines) {
      setErrorMessage(
        `Sua redação tem ${lineCount} linhas. O limite máximo da folha é de ${theme.max_lines} linhas.`
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    setSubmissionStep("Transmitindo folha de redação para a banca...");

    try {
      const steps = [
        "Analisando Competência 1: Adequação Temática e Gênero...",
        "Analisando Competência 2: Domínio da Norma Culta...",
        "Analisando Competência 3: Coesão e Estrutura dos Parágrafos...",
        "Analisando Competência 4: Consistência Argumentativa...",
        "Analisando Competência 5: Conclusão e Proposta de Fechamento...",
        "Gerando espelho oficial de notas e apontamentos...",
      ];

      let stepIdx = 0;
      const stepInterval = setInterval(() => {
        if (stepIdx < steps.length) {
          setSubmissionStep(steps[stepIdx]);
          stepIdx++;
        }
      }, 1500);

      const response = await fetch("/api/essays/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          essayId: initialEssay?.id,
          themeId: theme.id,
          themeTitle: theme.title,
          targetExam: theme.target_exam,
          content,
          lineCount,
        }),
      });

      clearInterval(stepInterval);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Falha ao processar avaliação de redação.");
      }

      const result = await response.json();
      if (result.essay?.id) {
        router.push(`/redacao/${result.essay.id}`);
      }
    } catch (err: any) {
      console.error("Erro na submissão de redação:", err);
      setErrorMessage(err.message || "Erro inesperado ao avaliar redação.");
      setIsSubmitting(false);
    }
  };

  // Linhas numeradas de 1 a 30
  const linesArray = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Bar de Status e Contadores */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#0B1120] border border-gray-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {theme.target_exam}
            </span>
            <span className="text-xs text-gray-400 font-medium truncate max-w-md">
              {theme.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          {/* Cronômetro */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 text-gray-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{formatDuration(secondsElapsed)}</span>
          </div>

          {/* Contador de Linhas com Régua */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition ${
              lineCount < theme.min_lines
                ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                : lineCount > theme.max_lines
                ? "bg-red-500/10 border-red-500/30 text-red-400"
                : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold"
            }`}
          >
            <span>
              {lineCount} / {theme.max_lines} linhas
            </span>
          </div>

          {/* Palavras */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 text-gray-400">
            <span>{wordCount} palavras</span>
          </div>

          {/* Botão Textos Motivadores */}
          <button
            type="button"
            onClick={() => setIsMotivatingDrawerOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-purple-400" />
            <span>Textos de Apoio</span>
          </button>
        </div>
      </div>

      {/* Banner de Erro se houver */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
          <span className="flex-1">{errorMessage}</span>
        </div>
      )}

      {/* Gaveta de Textos Motivadores (Retrátil) */}
      {isMotivatingDrawerOpen && (
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0F172A] border border-purple-500/30 space-y-4 animate-in slide-in-from-top-3">
          <div className="flex items-center justify-between border-b border-gray-800 pb-2">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wide">
              Coletânea de Textos Motivadores
            </span>
            <button
              onClick={() => setIsMotivatingDrawerOpen(false)}
              className="text-xs text-gray-400 hover:text-white"
            >
              Fechar Gaveta ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {theme.motivating_texts?.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-gray-900/90 border border-gray-800 text-xs space-y-1.5">
                <span className="font-bold text-gray-200">{item.title}</span>
                <p className="text-gray-400 italic leading-relaxed">&ldquo;{item.content}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FOLHA DIGITAL PAUTADA (ESTILO OFICIAL DE CONCURSO MILITAR) */}
      <div className="relative rounded-3xl bg-[#080D1A] border-2 border-gray-800 p-6 sm:p-10 shadow-2xl overflow-hidden">
        {/* Cabeçalho da Folha */}
        <div className="text-center pb-6 border-b-2 border-gray-800/80 mb-6 space-y-1">
          <span className="text-[11px] uppercase tracking-widest font-black text-gray-500">
            FOLHA OFICIAL DE RESPOSTA DEFINITIVA — {theme.target_exam}
          </span>
          <h2 className="text-sm sm:text-base font-extrabold text-white">
            {theme.title}
          </h2>
          <span className="text-[11px] text-gray-500 block">
            Utilize caneta esferográfica de tinta azul ou preta. Escreva com letra legível entre 20 e 30 linhas.
          </span>
        </div>

        {/* Linhas Pautadas Numeradas com Textarea Sobreposto */}
        <div className="relative min-h-[750px] font-mono text-sm leading-[34px]">
          {/* Pautas com Numeração Lateral */}
          <div className="absolute inset-0 pointer-events-none select-none">
            {linesArray.map((num) => (
              <div
                key={num}
                className="flex items-center h-[34px] border-b border-gray-800/50"
              >
                <span
                  className={`w-8 text-[11px] font-bold text-right pr-3 select-none ${
                    num >= 20 && num <= 30 ? "text-emerald-500/70" : "text-gray-600"
                  }`}
                >
                  {num.toString().padStart(2, "0")}
                </span>
                <div className="flex-1" />
              </div>
            ))}
          </div>

          {/* Textarea Real de Escrita */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isSubmitting}
            placeholder="Comece seu texto aqui (mínimo de 20 linhas para avaliação oficial)..."
            className="relative z-10 w-full h-[1020px] bg-transparent pl-10 pr-2 pt-[3px] text-gray-100 placeholder-gray-600 resize-none focus:outline-none leading-[34px] tracking-wide font-sans text-[14px]"
            spellCheck="true"
          />
        </div>

        {/* Rodapé de Ações */}
        <div className="pt-6 mt-6 border-t-2 border-gray-800/80 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSavingDraft || isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 text-xs font-bold text-gray-300 transition disabled:opacity-50"
          >
            {isSavingDraft ? (
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
            ) : (
              <Save className="w-4 h-4 text-amber-400" />
            )}
            <span>Salvar Rascunho</span>
          </button>

          <button
            type="button"
            onClick={handleSubmitEvaluation}
            disabled={isSubmitting || lineCount < 10}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-extrabold shadow-xl shadow-emerald-950/40 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Avaliando...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Enviar para Correção Oficial (IA)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Modal de Progresso da Avaliação */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="p-8 rounded-3xl bg-[#0B1120] border border-emerald-500/30 max-w-md w-full text-center space-y-5 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
              <Sparkles className="w-8 h-8 animate-spin" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-white">
                Banca Examinadora em Ação
              </h3>
              <p className="text-xs text-gray-400">
                Sua redação está sendo corrigida nas 5 Competências Militares Oficiais.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-gray-900/80 border border-gray-800 text-xs font-semibold text-emerald-400 animate-pulse">
              {submissionStep}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
