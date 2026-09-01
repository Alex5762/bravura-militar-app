import Link from "next/link";
import { Activity, ArrowLeft, Dumbbell } from "lucide-react";

export default function TAFPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 mb-2">
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Bloco 5 · Preparação Física</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Centro TAF 12 Semanas
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Periodização de treino físico para barra fixa, flexão, abdominal e corrida.
          </p>
        </div>
      </div>

      <div className="p-8 sm:p-12 rounded-3xl bg-[#0F172A] border border-gray-800 text-center max-w-xl mx-auto my-12">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto mb-4">
          <Activity className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">
          Centro TAF em Construção
        </h2>
        <p className="text-sm text-gray-400 leading-relaxed mb-6">
          O módulo de registro de treinos físicos, comparação com a linha de corte e curvas gráficas de evolução será implementado no <strong>Bloco 5</strong>.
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
