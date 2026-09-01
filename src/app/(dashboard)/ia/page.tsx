import { ChatInterface } from "@/components/ai/ChatInterface";
import { Sparkles, BrainCircuit } from "lucide-react";

export const dynamic = "force-dynamic";

export default function IAPage() {
  return (
    <div className="space-y-4 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>IA Assistente Pedagógica 24/7</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Tutor de Estudos Socrático
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
            Tire dúvidas conceituais, receba pistas orientadoras e domine os tópicos do edital sem decoreba.
          </p>
        </div>
      </div>

      {/* Interface Central */}
      <ChatInterface />
    </div>
  );
}
