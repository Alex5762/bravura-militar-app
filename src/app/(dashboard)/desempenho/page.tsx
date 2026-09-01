import Link from "next/link";
import { BarChart3, ArrowLeft, TrendingUp } from "lucide-react";

export default function DesempenhoPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20 mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Bloco 5 · Analytics & Raio-X</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Desempenho & Raio-X do Edital
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Análise detalhada de erros, acertos por disciplina e incidência das bancas.
          </p>
        </div>
      </div>

      <div className="p-8 sm:p-12 rounded-3xl bg-[#0F172A] border border-gray-800 text-center max-w-xl mx-auto my-12">
        <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 mx-auto mb-4">
          <BarChart3 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">
          Analytics & Raio-X em Construção
        </h2>
        <p className="text-sm text-gray-400 leading-relaxed mb-6">
          O módulo completo com gráficos de horas líquidas, histórico de simulados e incidência estatística de matérias será construído no <strong>Bloco 5</strong>.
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
