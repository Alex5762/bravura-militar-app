import Link from "next/link";
import { FileCheck2, ArrowLeft, Target } from "lucide-react";

export default function ProvasPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
            <Target className="w-3.5 h-3.5" />
            <span>Bloco 3 · Simulados & Caderno de Erros</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Provas & Simulados
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Gerador adaptativo de provas, cronômetro real e caderno de erros automático.
          </p>
        </div>
      </div>

      <div className="p-8 sm:p-12 rounded-3xl bg-[#0F172A] border border-gray-800 text-center max-w-xl mx-auto my-12">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto mb-4">
          <FileCheck2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">
          Gerador de Simulados em Construção
        </h2>
        <p className="text-sm text-gray-400 leading-relaxed mb-6">
          A fundação visual e de navegação está pronta. O motor de geração de simulados, filtros por banca e cronômetro serão implementados no <strong>Bloco 3</strong>.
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
