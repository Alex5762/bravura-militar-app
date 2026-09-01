import Link from "next/link";
import { FileEdit, ArrowLeft, PenTool } from "lucide-react";

export default function RedacaoPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
            <PenTool className="w-3.5 h-3.5" />
            <span>Bloco 4 · Oficina de Redação</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Oficina de Redação com IA
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Folha digital de redação com espelho oficial das 5 competências da banca.
          </p>
        </div>
      </div>

      <div className="p-8 sm:p-12 rounded-3xl bg-[#0F172A] border border-gray-800 text-center max-w-xl mx-auto my-12">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-4">
          <FileEdit className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">
          Oficina de Redação em Construção
        </h2>
        <p className="text-sm text-gray-400 leading-relaxed mb-6">
          A estrutura de navegação e shell do Bloco 1 está concluída. O editor de redação com contador de linhas e avaliação automática por competências será entregue no <strong>Bloco 4</strong>.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-sm font-bold text-amber-400 hover:bg-gray-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
