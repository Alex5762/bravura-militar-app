"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Flashcard, FlashcardDeck } from "@/types";
import {
  BrainCircuit,
  Sparkles,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowLeft,
  ChevronRight,
  Zap,
} from "lucide-react";

interface FlashcardPlayerProps {
  deck: FlashcardDeck & { cards: Flashcard[] };
  userId: string;
}

export function FlashcardPlayer({ deck, userId }: FlashcardPlayerProps) {
  const [cards, setCards] = useState<Flashcard[]>(deck.cards || []);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [sessionCompleted, setSessionCompleted] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [ratingsCount, setRatingsCount] = useState<{ easy: number; medium: number; hard: number }>({ easy: 0, medium: 0, hard: 0 });

  const currentCard = cards[currentIndex];

  const handleFlip = () => setIsFlipped((prev) => !prev);

  const handleRate = async (rating: "easy" | "medium" | "hard") => {
    if (!currentCard || isSaving) return;
    setIsSaving(true);
    setSaveError(null);

    try {
      const response = await fetch("/api/flashcards/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId: currentCard.id, rating }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error || "Não foi possível salvar a revisão.");

      setRatingsCount((prev) => ({ ...prev, [rating]: prev[rating] + 1 }));
      if (rating === "hard") setCards((prev) => [...prev, currentCard]);
      setIsFlipped(false);
      if (currentIndex < cards.length - 1) setCurrentIndex((prev) => prev + 1);
      else setSessionCompleted(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Não foi possível salvar a revisão.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.code === "Space") {
      e.preventDefault();
      handleFlip();
    } else if (isFlipped && !isSaving) {
      if (e.key === "1") { e.preventDefault(); handleRate("hard"); }
      else if (e.key === "2") { e.preventDefault(); handleRate("medium"); }
      else if (e.key === "3") { e.preventDefault(); handleRate("easy"); }
    }
  }, [isFlipped, isSaving, currentIndex, cards.length]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (sessionCompleted) {
    return (
      <div className="p-8 sm:p-12 rounded-3xl bg-[#0F172A] border border-gray-800 shadow-2xl text-center space-y-6 max-w-xl mx-auto animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto"><Sparkles className="w-8 h-8" /></div>
        <div className="space-y-2"><h2 className="text-2xl sm:text-3xl font-extrabold text-white">Deck Concluído com Sucesso!</h2><p className="text-xs sm:text-sm text-gray-400">Você revisou todos os cartões de <strong className="text-amber-400">{deck.title}</strong>. O algoritmo de repetição espaçada agendou os próximos intervalos.</p></div>
        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-gray-900 border border-gray-800">
          <div className="text-center"><div className="text-lg font-black text-emerald-400">{ratingsCount.easy}</div><div className="text-[10px] text-gray-400 uppercase font-bold">Fácil</div></div>
          <div className="text-center border-x border-gray-800"><div className="text-lg font-black text-amber-400">{ratingsCount.medium}</div><div className="text-[10px] text-gray-400 uppercase font-bold">Médio</div></div>
          <div className="text-center"><div className="text-lg font-black text-red-400">{ratingsCount.hard}</div><div className="text-[10px] text-gray-400 uppercase font-bold">Difícil</div></div>
        </div>
        <div className="pt-4 flex items-center justify-center gap-4">
          <button type="button" onClick={() => { setCards(deck.cards || []); setCurrentIndex(0); setIsFlipped(false); setSessionCompleted(false); setRatingsCount({ easy: 0, medium: 0, hard: 0 }); }} className="py-3 px-6 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 text-white text-xs font-bold transition flex items-center gap-2"><RotateCw className="w-4 h-4" /><span>Revisar Novamente</span></button>
          <Link href="/flashcards" className="py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-xs shadow-md hover:brightness-105 transition"><span>Voltar aos Decks</span></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in duration-300">
      <div className="flex items-center justify-between gap-4"><Link href="/flashcards" className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white transition"><ArrowLeft className="w-4 h-4" /><span>Outros Decks</span></Link><div className="text-xs font-bold text-amber-400">Cartão {currentIndex + 1} de {cards.length}</div></div>
      <div className="w-full h-1.5 rounded-full bg-gray-900 overflow-hidden"><div className="h-full bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full transition-all duration-300" style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }} /></div>
      <div onClick={handleFlip} role="button" tabIndex={0} aria-label="Virar cartão flashcard" className="min-h-[320px] p-8 sm:p-10 rounded-3xl bg-[#0F172A] border-2 border-gray-800 hover:border-amber-500/40 cursor-pointer shadow-2xl flex flex-col justify-between transition-all duration-300 select-none group relative">
        <div className="flex items-center justify-between text-xs text-gray-500"><span className="font-bold uppercase tracking-wider text-amber-400/80">{isFlipped ? "Resposta & Resolução" : "Pergunta / Conceito"}</span><span className="flex items-center gap-1 text-[11px] text-gray-400 group-hover:text-amber-400 transition"><RotateCw className="w-3.5 h-3.5" /><span>Clique ou aperte [Espaço] para virar</span></span></div>
        <div className="py-6 text-center space-y-4"><div className="text-lg sm:text-2xl font-bold text-white leading-relaxed">{isFlipped ? currentCard.back_text : currentCard.front_text}</div>{isFlipped && currentCard.explanation && <p className="text-xs sm:text-sm text-gray-400 max-w-lg mx-auto leading-relaxed pt-3 border-t border-gray-800/80 animate-in fade-in">{currentCard.explanation}</p>}</div>
        <div className="text-center text-[10px] text-gray-600 font-mono">Deck: {deck.title}</div>
      </div>
      {saveError && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">{saveError}</div>}
      {isFlipped ? <div className="space-y-3 animate-in fade-in duration-200"><div className="text-center text-xs font-semibold text-gray-400">{isSaving ? "Salvando revisão..." : "Como foi lembrar desta resposta?"}</div><div className="grid grid-cols-3 gap-3">
        <button type="button" disabled={isSaving} onClick={() => handleRate("hard")} className="py-3.5 px-4 rounded-2xl bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 disabled:opacity-50 text-red-300 font-bold text-xs transition flex flex-col items-center gap-1 shadow-sm"><span>Difícil [1]</span><span className="text-[10px] text-red-400/80 font-normal">Revisar amanhã</span></button>
        <button type="button" disabled={isSaving} onClick={() => handleRate("medium")} className="py-3.5 px-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 disabled:opacity-50 text-amber-300 font-bold text-xs transition flex flex-col items-center gap-1 shadow-sm"><span>Médio [2]</span><span className="text-[10px] text-amber-400/80 font-normal">Revisar em 2-3 dias</span></button>
        <button type="button" disabled={isSaving} onClick={() => handleRate("easy")} className="py-3.5 px-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 disabled:opacity-50 text-emerald-300 font-bold text-xs transition flex flex-col items-center gap-1 shadow-sm"><span>Fácil [3]</span><span className="text-[10px] text-emerald-400/80 font-normal">Revisar em 4-7 dias</span></button>
      </div></div> : <button type="button" onClick={handleFlip} className="w-full py-4 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 text-white font-bold text-xs transition flex items-center justify-center gap-2"><RotateCw className="w-4 h-4 text-amber-400" /><span>Revelar Resposta [Espaço]</span></button>}
    </div>
  );
}
