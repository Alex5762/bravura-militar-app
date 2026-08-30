import Link from "next/link";
import { Shield, BookOpen, BrainCircuit, FileEdit, Activity, Award, LogIn } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F17] text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#0F172A]/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="font-black tracking-wider text-lg text-white block leading-none">BRAVURA</span>
              <span className="text-[10px] text-amber-400 font-semibold tracking-widest uppercase">Área do Aluno</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg bg-amber-500 text-gray-950 font-bold hover:bg-amber-400 transition"
            >
              <LogIn className="w-4 h-4" />
              Entrar na Plataforma
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-12">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            <span>Repositório Oficial do Aplicativo</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Plataforma de Estudos <span className="text-amber-400">Bravura Militar</span>
          </h1>
          <p className="text-gray-400 mt-4 text-lg">
            Ambiente do aluno com IA assistente de estudos 24/7, gerador de simulados das bancas, laboratório de redação e centro de preparação física TAF.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Trilhas por Edital</h3>
            <p className="text-gray-400 text-sm">
              Cursos da ESA, EsPCEx, EEAr, PM e Bombeiros com aulas organizadas estritamente pelo programa oficial.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">IA Assistente 24/7</h3>
            <p className="text-gray-400 text-sm">
              Tira-dúvidas inteligente contextualizado nos editais militares para resolver questões passo a passo.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <FileEdit className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Oficina de Redação</h3>
            <p className="text-gray-400 text-sm">
              Correção detalhada no espelho oficial das 5 competências exigidas pelas bancas examinadoras.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Centro TAF</h3>
            <p className="text-gray-400 text-sm">
              Periodização de 12 semanas de barra fixa, flexão, abdominal e corrida para atingir os índices com folga.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Gerador de Simulados</h3>
            <p className="text-gray-400 text-sm">
              Provas geradas sob medida filtrando por matéria, dificuldade e bancas anteriores com cronômetro real.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6 text-center text-xs text-gray-500">
        Bravura Militar © 2026 · Plataforma de Ensino e Tecnologia
      </footer>
    </div>
  );
}
