import Link from "next/link";
import {
  Shield,
  BookOpen,
  BrainCircuit,
  FileEdit,
  Activity,
  Award,
  LogIn,
  UserPlus,
  ArrowRight,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F17] text-gray-100 selection:bg-amber-500/30 selection:text-amber-200">
      {/* Header */}
      <header className="border-b border-gray-800/80 bg-[#0F172A]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-sm">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="font-black tracking-wider text-lg text-white block leading-none">
                BRAVURA
              </span>
              <span className="text-[10px] text-amber-400 font-bold tracking-widest uppercase">
                Área do Aluno
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/login"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800/60 border border-transparent hover:border-gray-700 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Entrar</span>
            </Link>

            <Link
              href="/cadastro"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 shadow-md shadow-amber-500/10 hover:brightness-105 active:scale-[0.98] transition"
            >
              <UserPlus className="w-4 h-4" />
              <span>Criar Conta</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            <span>Plataforma SaaS Oficial</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Preparatório Inteligente <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500">
              Bravura Militar
            </span>
          </h1>
          <p className="text-gray-400 mt-4 text-base sm:text-lg leading-relaxed">
            Ambiente do aluno com IA assistente 24/7, simulados por edital, oficina de redação com correção automática em 10s e periodização física para o TAF.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-8">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-sm shadow-lg shadow-amber-500/10 hover:brightness-105 active:scale-[0.99] transition"
            >
              <span>Acessar Área do Aluno</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/cadastro"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0F172A] border border-gray-800 text-white font-bold text-sm hover:border-amber-500/50 hover:bg-gray-900 transition"
            >
              <span>Cadastrar Aluno</span>
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Trilhas por Edital</h3>
            <p className="text-gray-400 text-sm">
              Cursos da ESA, EsPCEx, EEAr, PM e Bombeiros com aulas organizadas estritamente pelo programa oficial.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">IA Assistente 24/7</h3>
            <p className="text-gray-400 text-sm">
              Tira-dúvidas inteligente contextualizado nos editais militares para resolver questões passo a passo.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <FileEdit className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Oficina de Redação</h3>
            <p className="text-gray-400 text-sm">
              Correção detalhada no espelho oficial das 5 competências exigidas pelas bancas examinadoras.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Centro TAF</h3>
            <p className="text-gray-400 text-sm">
              Periodização de 12 semanas de barra fixa, flexão, abdominal e corrida para atingir os índices com folga.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F172A] border border-gray-800 hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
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
      <footer className="border-t border-gray-800/80 py-6 text-center text-xs text-gray-500">
        Bravura Militar © 2026 · Plataforma de Ensino e Tecnologia
      </footer>
    </div>
  );
}
