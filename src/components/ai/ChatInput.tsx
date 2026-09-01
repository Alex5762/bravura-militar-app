"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Send, Square, Sparkles, Lightbulb, Compass, HelpCircle } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  onAbort?: () => void;
}

export function ChatInput({ onSendMessage, isLoading, onAbort }: ChatInputProps) {
  const [input, setInput] = useState<string>("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Ajusta altura automaticamente
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        140
      )}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isLoading) return;
    onSendMessage(prompt);
  };

  return (
    <div className="space-y-2.5 pt-2">
      {/* Botões de Ação Rápida Pedagógica */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
        <button
          onClick={() => handleQuickPrompt("Pode me dar apenas uma dica sutil de qual o primeiro passo dessa questão?")}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900/90 border border-gray-800 text-gray-300 hover:text-amber-400 hover:border-amber-500/30 transition flex-shrink-0 disabled:opacity-50"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
          <span>Dica do 1º Passo</span>
        </button>

        <button
          onClick={() => handleQuickPrompt("Como posso entender esse conceito de forma simples e intuitiva antes das fórmulas?")}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900/90 border border-gray-800 text-gray-300 hover:text-purple-400 hover:border-purple-500/30 transition flex-shrink-0 disabled:opacity-50"
        >
          <Compass className="w-3.5 h-3.5 text-purple-400" />
          <span>Explicação Intuitiva</span>
        </button>

        <button
          onClick={() => handleQuickPrompt("Cheguei a um resultado diferente. Me faça perguntas para eu descobrir onde errei meu cálculo.")}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900/90 border border-gray-800 text-gray-300 hover:text-cyan-400 hover:border-cyan-500/30 transition flex-shrink-0 disabled:opacity-50"
        >
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>Onde Errei?</span>
        </button>
      </div>

      {/* Caixa de Entrada */}
      <div className="relative flex items-end rounded-2xl bg-[#0F172A] border border-gray-800 focus-within:border-purple-500/50 shadow-2xl transition p-2">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tire sua dúvida ou envie seu raciocínio (Enter envia, Shift+Enter pula linha)..."
          rows={1}
          className="w-full resize-none bg-transparent px-3 py-1.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none max-h-36 overflow-y-auto leading-relaxed"
        />

        <div className="flex items-center gap-1.5 flex-shrink-0 pb-0.5">
          {isLoading ? (
            <button
              type="button"
              onClick={onAbort}
              className="p-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition"
              title="Interromper geração"
            >
              <Square className="w-4 h-4 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!input.trim()}
              className="p-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-amber-600 text-white hover:opacity-95 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-purple-900/20"
              title="Enviar mensagem"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
