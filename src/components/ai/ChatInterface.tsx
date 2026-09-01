"use client";

import { useState, useEffect, useRef } from "react";
import { AIMessage, AIConversation, AIChatContext } from "@/types";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { ConversationList } from "./ConversationList";
import { createClient } from "@/lib/supabase/client";
import {
  BrainCircuit,
  Sparkles,
  AlertCircle,
  Menu,
  X,
  Loader2,
  Shield,
  HelpCircle,
} from "lucide-react";

interface ChatInterfaceProps {
  initialConversationId?: string;
  context?: AIChatContext;
}

export function ChatInterface({
  initialConversationId,
  context,
}: ChatInterfaceProps) {
  const supabase = createClient();
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | undefined>(
    initialConversationId
  );
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [userId, setUserId] = useState<string>("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Auto scroll para o final das mensagens
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Carrega usuário e histórico de conversas
  useEffect(() => {
    const fetchUserDataAndConversations = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUserId(user.id);
        const { data: convs } = await supabase
          .from("ai_conversations")
          .select("*")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false });

        if (convs) {
          setConversations(convs);
        }
      }
    };

    fetchUserDataAndConversations();
  }, []);

  // Carrega mensagens quando seleciona uma conversa
  useEffect(() => {
    if (!activeConversationId) {
      setMessages([
        {
          id: "welcome-msg",
          conversation_id: "default",
          sender: "assistant",
          content: `Olá, futuro militar! 🪖\n\nEu sou o seu **Tutor Socrático de Estudos do Bravura Militar**.\n\nMeu objetivo é ajudar você a **dominar os conteúdos do edital**, guiando seu raciocínio passo a passo.\n\nSeja uma dúvida em matemática, gramática, física ou história, me envie sua pergunta ou resolução para começarmos!`,
          tokens_used: 0,
          created_at: new Date().toISOString(),
        },
      ]);
      return;
    }

    const fetchMessages = async () => {
      const { data: msgs } = await supabase
        .from("ai_messages")
        .select("*")
        .eq("conversation_id", activeConversationId)
        .order("created_at", { ascending: true });

      if (msgs && msgs.length > 0) {
        setMessages(msgs);
      } else {
        setMessages([]);
      }
    };

    fetchMessages();
  }, [activeConversationId]);

  // Envio de mensagem com Streaming SSE
  const handleSendMessage = async (text: string) => {
    setErrorMessage(null);
    setIsLoading(true);

    const userTempMsg: AIMessage = {
      id: `user-${Date.now()}`,
      conversation_id: activeConversationId || "temp",
      sender: "user",
      content: text,
      tokens_used: 0,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userTempMsg]);

    const assistantTempId = `assistant-${Date.now()}`;
    const assistantTempMsg: AIMessage = {
      id: assistantTempId,
      conversation_id: activeConversationId || "temp",
      sender: "assistant",
      content: "",
      tokens_used: 0,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, assistantTempMsg]);

    try {
      abortControllerRef.current = new AbortController();

      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversationId: activeConversationId,
          message: text,
          context,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Erro ${response.status}: Falha ao processar resposta da IA.`
        );
      }

      const returnedConvId = response.headers.get("X-Conversation-Id");
      if (returnedConvId && returnedConvId !== activeConversationId) {
        setActiveConversationId(returnedConvId);
        // Atualiza lista de conversas
        const { data: convs } = await supabase
          .from("ai_conversations")
          .select("*")
          .eq("user_id", userId)
          .order("updated_at", { ascending: false });
        if (convs) setConversations(convs);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (dataStr === "[DONE]") break;

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  accumulatedText += parsed.text;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantTempId
                        ? { ...msg, content: accumulatedText }
                        : msg
                    )
                  );
                }
              } catch {
                // Linha incompleta
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Stream abortado pelo usuário.");
      } else {
        console.error("Erro na comunicação com o chat:", err);
        setErrorMessage(
          err.message || "Ocorreu um erro ao comunicar com a IA. Tente novamente."
        );
        // Remove a mensagem vazia do assistente em caso de falha imediata
        setMessages((prev) =>
          prev.filter((msg) => msg.id !== assistantTempId || msg.content.length > 0)
        );
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleAbort = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  const handleNewConversation = () => {
    setActiveConversationId(undefined);
    setIsSidebarOpen(false);
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await supabase.from("ai_conversations").delete().eq("id", id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(undefined);
      }
    } catch (err) {
      console.error("Erro ao deletar conversa:", err);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-[550px] rounded-3xl bg-[#090D16] border border-gray-800 overflow-hidden shadow-2xl relative">
      {/* Sidebar de Histórico (Desktop + Mobile Drawer) */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-72 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <ConversationList
          conversations={conversations}
          activeId={activeConversationId}
          onSelectConversation={(id) => {
            setActiveConversationId(id);
            setIsSidebarOpen(false);
          }}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
        />
      </div>

      {/* Overlay mobile para fechar sidebar */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Painel Central do Chat */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-gradient-to-b from-[#090D16] to-[#0D1526]">
        {/* Header do Chat */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-800/80 bg-[#090D16]/90 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 hover:text-white md:hidden"
            >
              {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <BrainCircuit className="w-4 h-4" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">Tutor IA Socrático</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Sparkles className="w-2.5 h-2.5" />
                  Gemini Flash 2.0
                </span>
              </div>
              <span className="text-[11px] text-gray-400">
                {context?.subject
                  ? `Contexto: ${context.subject}`
                  : "Preparação Militar 24/7"}
              </span>
            </div>
          </div>
        </div>

        {/* Banner de Erro */}
        {errorMessage && (
          <div className="mx-4 mt-3 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span className="flex-1">{errorMessage}</span>
            <button
              onClick={() => setErrorMessage(null)}
              className="p-1 hover:bg-red-500/20 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Feed de Mensagens */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-2 scrollbar-thin">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}

          {isLoading && messages[messages.length - 1]?.sender === "user" && (
            <div className="flex items-center gap-3 my-4 text-gray-400 text-xs animate-pulse">
              <div className="w-8 h-8 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <span>O Tutor está formulando a orientação socrática...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Inferior */}
        <div className="p-4 border-t border-gray-800/80 bg-[#090D16]/90 backdrop-blur">
          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            onAbort={handleAbort}
          />
        </div>
      </div>
    </div>
  );
}
