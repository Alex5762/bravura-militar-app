"use client";

import { useState } from "react";
import { AIMessage } from "@/types";
import { Bot, User, Copy, Check, Sparkles } from "lucide-react";

interface ChatMessageProps {
  message: AIMessage;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const isUser = message.sender === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignora erro de clipboard
    }
  };

  return (
    <div
      className={`flex items-start gap-3.5 my-4 group ${
        isUser ? "flex-row-reverse" : "flex-row"
      } animate-in fade-in slide-in-from-bottom-2 duration-300`}
    >
      {/* Avatar */}
      <div
        className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md ${
          isUser
            ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
            : "bg-purple-500/20 text-purple-400 border border-purple-500/40 shadow-purple-500/10"
        }`}
      >
        {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </div>

      {/* Conteúdo do Balão */}
      <div
        className={`relative max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed border ${
          isUser
            ? "bg-amber-500/10 border-amber-500/30 text-gray-100 rounded-tr-sm"
            : "bg-[#0F172A] border-gray-800 text-gray-200 rounded-tl-sm shadow-xl"
        }`}
      >
        {/* Identificador / Tag */}
        <div className="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-gray-800/60">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            {isUser ? (
              <span className="text-amber-400">Você</span>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-purple-400">Tutor Socrático Militar</span>
              </>
            )}
          </div>

          <button
            onClick={handleCopy}
            className="opacity-0 group-hover:opacity-100 transition p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-white"
            title="Copiar mensagem"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Texto com quebra de linha preservada e destaque */}
        <div className="whitespace-pre-wrap font-sans text-[13.5px] tracking-wide text-gray-200">
          {message.content}
        </div>
      </div>
    </div>
  );
}
