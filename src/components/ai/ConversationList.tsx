"use client";

import { AIConversation } from "@/types";
import { MessageSquare, Plus, Trash2, Sparkles, BookOpen } from "lucide-react";

interface ConversationListProps {
  conversations: AIConversation[];
  activeId?: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
}

export function ConversationList({
  conversations,
  activeId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
}: ConversationListProps) {
  return (
    <div className="flex flex-col h-full bg-[#0B1120] border-r border-gray-800/80 p-4 space-y-4">
      {/* Botão Nova Conversa */}
      <button
        onClick={onNewConversation}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-600/90 to-amber-600/90 hover:from-purple-600 hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-purple-900/20 transition group"
      >
        <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
        <span>Nova Dúvida</span>
      </button>

      {/* Lista de Conversas Anteriores */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
        <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider px-2 py-1">
          Histórico de Dúvidas
        </div>

        {conversations.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-xs px-4">
            Nenhuma dúvida anterior. Envie sua primeira pergunta ao lado!
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeId;
            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-xs font-medium transition ${
                  isActive
                    ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                    : "text-gray-400 hover:text-gray-200 hover:bg-gray-900/80 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 text-gray-500 group-hover:text-purple-400" />
                  <span className="truncate">{conv.title}</span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("Deseja realmente apagar esta conversa?")) {
                      onDeleteConversation(conv.id);
                    }
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 rounded transition"
                  title="Excluir histórico"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Dica de Utilização */}
      <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 text-[11px] text-gray-400 leading-relaxed">
        <div className="flex items-center gap-1.5 text-amber-400 font-semibold mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Postura Socrática</span>
        </div>
        A IA foi treinada para orientar seu raciocínio com dicas e perguntas, preparando você para pensar como na hora da prova.
      </div>
    </div>
  );
}
