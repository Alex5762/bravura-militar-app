import Link from "next/link";
import { Shield, BookOpen, BrainCircuit, FileEdit, Activity, CheckCircle2 } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#0B0F17] text-gray-100 selection:bg-amber-500/30 selection:text-amber-200">
      {/* Coluna Visual Esquerda (Destaque Institucional / Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-gradient-to-br from-[#0F172A] via-[#0B0F17] to-[#0A192F] border-r border-gray-800/80 overflow-hidden">
        {/* Elemento de iluminação militar de fundo */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Header Superior Esquerdo */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 group-hover:border-amber-400/50 transition duration-200">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="font-black tracking-wider text-xl text-white block leading-none">
                BRAVURA
              </span>
              <span className="text-[10px] text-amber-400 font-bold tracking-widest uppercase">
                Militar · Plataforma do Aluno
              </span>
            </div>
          </Link>
        </div>

        {/* Conteúdo Central com Proposta de Valor */}
        <div className="relative z-10 my-auto py-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-6">
            <span>Preparação de Alto Rendimento</span>
          </div>

          <h1 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight tracking-tight mb-4">
            Disciplina, Inteligência & <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500">
              Aprovação Militar
            </span>
          </h1>

          <p className="text-gray-400 text-base max-w-lg mb-8 leading-relaxed">
            Tenha em mãos a plataforma de estudo mais completa do Brasil: IA 24/7 contextualizada nas bancas, correção instantânea de redação e periodização física para o TAF.
          </p>

          {/* Destaques */}
          <div className="space-y-4 max-w-lg">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-gray-900/50 border border-gray-800/80 backdrop-blur">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Editais 100% Mapeados</h2>
                <p className="text-xs text-gray-400 mt-0.5">Trilhas estruturadas para ESA, EsPCEx, EEAr, PM e Bombeiros.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-gray-900/50 border border-gray-800/80 backdrop-blur">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">IA Assistente 24/7</h2>
                <p className="text-xs text-gray-400 mt-0.5">Tira-dúvidas e resolução de questões passo a passo sem limites.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-gray-900/50 border border-gray-800/80 backdrop-blur">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <FileEdit className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Oficina de Redação</h2>
                <p className="text-xs text-gray-400 mt-0.5">Correção nos 5 critérios oficiais da banca em 10 segundos.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-gray-900/50 border border-gray-800/80 backdrop-blur">
              <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0 mt-0.5">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Centro TAF 12 Semanas</h2>
                <p className="text-xs text-gray-400 mt-0.5">Periodização científica para atingir os índices com folga.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé Esquerdo */}
        <div className="relative z-10 flex items-center justify-between text-xs text-gray-500 border-t border-gray-800/60 pt-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-500" />
            <span>Ambiente 100% Seguro · Criptografia SSL</span>
          </div>
          <span>Bravura Militar © 2026</span>
        </div>
      </div>

      {/* Coluna Direita (Formulário) */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md">
          {/* Header Mobile com Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Shield className="w-6 h-6" />
              </div>
              <div className="text-left">
                <span className="font-black tracking-wider text-lg text-white block leading-none">
                  BRAVURA
                </span>
                <span className="text-[9px] text-amber-400 font-bold tracking-widest uppercase">
                  Militar · Área do Aluno
                </span>
              </div>
            </Link>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
