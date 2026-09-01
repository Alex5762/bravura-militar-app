"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  Mail,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage("Por favor, informe seu e-mail cadastrado.");
      return;
    }

    try {
      setLoading(true);
      const redirectToUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/dashboard/perfil`
          : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: redirectToUrl,
        }
      );

      if (error) {
        setErrorMessage(
          error.message || "Erro ao solicitar redefinição. Verifique o e-mail digitado."
        );
        return;
      }

      setSuccess(true);
    } catch (err) {
      setErrorMessage("Ocorreu um erro inesperado. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="w-full text-center py-6 animate-in fade-in-50 duration-300">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">
          Link de Recuperação Enviado!
        </h2>
        <p className="text-gray-400 text-sm mt-3 leading-relaxed max-w-sm mx-auto">
          Enviamos as instruções para o e-mail <strong className="text-white">{email}</strong>. Siga o link recebido para cadastrar uma nova senha.
        </p>

        <div className="mt-8 pt-6 border-t border-gray-800">
          <Link
            href="/login"
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-sm tracking-wide shadow-lg hover:brightness-105 transition flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para o Login</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header do Card */}
      <div className="mb-8 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Recuperação de Acesso</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Recuperar Senha
        </h1>
        <p className="text-sm text-gray-400 mt-1.5">
          Informe seu e-mail para receber um link de redefinição seguro.
        </p>
      </div>

      {/* Alerta de Erro */}
      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/30 flex items-start gap-3 text-red-300 text-sm animate-in fade-in-50 duration-200">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">{errorMessage}</div>
        </div>
      )}

      {/* Formulário */}
      <form onSubmit={handleResetPassword} className="space-y-5">
        {/* Campo E-mail */}
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-gray-300 uppercase tracking-wider"
          >
            E-mail Cadastrado
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu.email@exemplo.com"
              required
              autoComplete="email"
              className="w-full pl-10 pr-4 py-3 bg-[#111827] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-200"
            />
          </div>
        </div>

        {/* Botão Enviar Link */}
        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-sm tracking-wide shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 hover:brightness-105 active:scale-[0.99] transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Enviando link...</span>
            </>
          ) : (
            <>
              <KeyRound className="w-4 h-4" />
              <span>Enviar Link de Redefinição</span>
            </>
          )}
        </button>
      </form>

      {/* Divisor & Link de Retorno */}
      <div className="mt-8 pt-6 border-t border-gray-800/80 text-center">
        <Link
          href="/login"
          className="font-semibold text-gray-400 hover:text-white transition inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o Login</span>
        </Link>
      </div>
    </div>
  );
}
