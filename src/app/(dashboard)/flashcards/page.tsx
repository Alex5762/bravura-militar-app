"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { FlashcardDeck, Flashcard } from "@/types";
import { INITIAL_FLASHCARD_DECKS } from "@/lib/flashcards";
import { FlashcardPlayer } from "@/components/flashcards/FlashcardPlayer";
import { SUBJECT_LABELS } from "@/lib/questions";
import {
  BrainCircuit,
  Sparkles,
  Layers,
  Play,
  RotateCw,
  Award,
  ChevronRight,
  BookOpen,
  Loader2,
} from "lucide-react";

export default function FlashcardsPage() {
  const supabase = createClient();
  const [decks, setDecks] = useState<(FlashcardDeck & { cards: Flashcard[] })[]>(
    INITIAL_FLASHCARD_DECKS
  );
  const [activeDeck, setActiveDeck] = useState<(FlashcardDeck & { cards: Flashcard[] }) | null>(
    null
  );
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDecks = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) setUserId(user.id);

        const { data: dbDecks } = await supabase
          .from("flashcard_decks")
          .select("*, flashcards(*)");

        if (dbDecks && dbDecks.length > 0) {
          const mapped = dbDecks.map((d: any) => ({
            ...d,
            cards: (d.flashcards || []).sort(
              (a: any, b: any) => a.sort_order - b.sort_order
            ),
          }));
          setDecks(mapped);
        }
      } catch (err) {
        console.error("Erro ao carregar decks de flashcards:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDecks();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-medium">Carregando seus decks de memorização...</span>
      </div>
    );
  }

  // Se um deck estiver ativo, renderiza o FlashcardPlayer
  if (activeDeck) {
    return (
      <div className="space-y-6">
        <FlashcardPlayer deck={activeDeck} userId={userId} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header dos Flashcards */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#111827] to-[#0A192F] border border-gray-800 p-6 sm:p-8 shadow-xl">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Repetição Espaçada Inteligente (SRS / Modo Anki)</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            Flashcards de Memorização Ativa
          </h1>

          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Fixe fórmulas matemáticas, regras de crase, artigos constitucionais e datas históricas antes da curva do esquecimento.
          </p>
        </div>
      </div>

      {/* Catálogo de Decks Militares */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            Decks Recomendados por Disciplina
          </h2>
          <span className="text-xs text-gray-400">{decks.length} decks disponíveis</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className="p-6 rounded-3xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/50 hover:shadow-xl transition-all duration-200 flex flex-col justify-between gap-6 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-gray-900 border border-gray-800 text-amber-400">
                    Edital {deck.target_exam}
                  </span>
                  <span className="text-xs text-gray-500 font-semibold">
                    {deck.cards?.length || deck.total_cards} cartões
                  </span>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                  {deck.title}
                </h3>

                {deck.description && (
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {deck.description}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-gray-500">
                  {SUBJECT_LABELS[deck.subject] || deck.subject}
                </span>

                <button
                  type="button"
                  onClick={() => setActiveDeck(deck)}
                  className="py-2 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-black text-xs shadow-md hover:brightness-105 transition flex items-center gap-1.5"
                >
                  <span>Estudar Deck</span>
                  <Play className="w-3 h-3 fill-gray-950" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
