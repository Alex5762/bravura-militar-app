"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { calculatePasswordStrength } from "@/lib/utils";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function CadastroPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();
  const passwordStrength = calculatePasswordStrength(password);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMessage("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("As senhas digitadas não coincidem. Verifique e tente novamente.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("A senha deve conter no mínimo 6 caracteres.");
      return;
    }

    if (!acceptTerms) {
      setErrorMessage("Você precisa concordar com os Termos de Uso e Política de Privacidade para continuar.");
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: name.trim(),
            target_exam: "ESA",
          },
        },
      });

      if (error) {
        if (error.message.includes("User already registered")) {
          setErrorMessage("Este e-mail já está cadastrado. Tente fazer login ou recuperar a senha.");
        } else {
          setErrorMessage(error.message || "Erro ao cadastrar. Tente novamente.");
        }
        return;
      }

      // Se a conta foi criada
      if (data.user) {
        // Garante sincronização imediata no perfil público (public.users)
        try {
          await supabase.from("users").upsert({
            id: data.user.id,
            name: name.trim(),
            email: email.trim(),
            role: "student",
            target_exam: "ESA",
          });
        } catch (syncErr) {
          // Ignora se já inserido pelo trigger
        }

        // Se houver sessão imediata (e-mail sem confirmação estrita)
        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setSuccess(true);
        }
      }
    } catch (err) {
      setErrorMessage("Ocorreu um erro inesperado. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="w-full text-center py-6 animate-in fade-in-50 duration-300">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">
          Cadastro Realizado com Sucesso!
        </h2>
        <p className="text-gray-400 text-sm mt-3 leading-relaxed max-w-sm mx-auto">
          Enviamos um link de confirmação para o seu e-mail <strong className="text-white">{email}</strong>. Acesse sua caixa de entrada para ativar sua conta.
        </p>

        <div className="mt-8 pt-6 border-t border-gray-800">
          <Link
            href="/login"
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-sm tracking-wide shadow-lg hover:brightness-105 transition flex items-center justify-center gap-2"
          >
            <span>Ir para a Página de Login</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header do Card */}
      <div className="mb-6 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Criar Conta de Aluno</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Comece sua Preparação
        </h1>
        <p className="text-sm text-gray-400 mt-1.5">
          Acesse a plataforma de estudos inteligente do Bravura Militar.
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
      <form onSubmit={handleRegister} className="space-y-4">
        {/* Nome Completo */}
        <div className="space-y-1.5">
          <label
            htmlFor="name"
            className="block text-xs font-semibold text-gray-300 uppercase tracking-wider"
          >
            Nome Completo
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <User className="w-4 h-4" />
            </div>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Gabriel Oliveira"
              required
              autoComplete="name"
              className="w-full pl-10 pr-4 py-2.5 bg-[#111827] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-200"
            />
          </div>
        </div>

        {/* E-mail */}
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-gray-300 uppercase tracking-wider"
          >
            E-mail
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
              className="w-full pl-10 pr-4 py-2.5 bg-[#111827] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-200"
            />
          </div>
        </div>

        {/* Senha */}
        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-xs font-semibold text-gray-300 uppercase tracking-wider"
          >
            Senha
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Crie uma senha forte"
              required
              autoComplete="new-password"
              className="w-full pl-10 pr-11 py-2.5 bg-[#111827] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-200"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Ocultar senha" : "Exibir senha"}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-500 hover:text-gray-300 transition"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Indicador de Força da Senha */}
          {password && (
            <div className="pt-2 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-gray-400">Força da Senha:</span>
                <span className="font-semibold text-amber-400">
                  {passwordStrength.label}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 h-1.5">
                <div
                  className={`rounded-full transition-all duration-300 ${
                    passwordStrength.score >= 1 ? passwordStrength.color : "bg-gray-800"
                  }`}
                />
                <div
                  className={`rounded-full transition-all duration-300 ${
                    passwordStrength.score >= 2 ? passwordStrength.color : "bg-gray-800"
                  }`}
                />
                <div
                  className={`rounded-full transition-all duration-300 ${
                    passwordStrength.score >= 3 ? passwordStrength.color : "bg-gray-800"
                  }`}
                />
                <div
                  className={`rounded-full transition-all duration-300 ${
                    passwordStrength.score >= 4 ? passwordStrength.color : "bg-gray-800"
                  }`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Confirmar Senha */}
        <div className="space-y-1.5">
          <label
            htmlFor="confirmPassword"
            className="block text-xs font-semibold text-gray-300 uppercase tracking-wider"
          >
            Confirmar Senha
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita sua senha"
              required
              autoComplete="new-password"
              className="w-full pl-10 pr-4 py-2.5 bg-[#111827] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-200"
            />
          </div>
        </div>

        {/* Aceite de Termos */}
        <div className="pt-2">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-gray-700 bg-gray-900 text-amber-500 focus:ring-amber-500 focus:ring-offset-gray-900"
            />
            <span className="text-xs text-gray-400 leading-tight">
              Concordo com os{" "}
              <span className="text-amber-400 underline underline-offset-2">Termos de Uso</span>{" "}
              e a{" "}
              <span className="text-amber-400 underline underline-offset-2">Política de Privacidade</span>{" "}
              do Bravura Militar.
            </span>
          </label>
        </div>

        {/* Botão Cadastrar */}
        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-sm tracking-wide shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 hover:brightness-105 active:scale-[0.99] transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Criando sua conta...</span>
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Criar Conta e Começar</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </>
          )}
        </button>
      </form>

      {/* Divisor & Link de Login */}
      <div className="mt-6 pt-6 border-t border-gray-800/80 text-center">
        <p className="text-sm text-gray-400">
          Já possui cadastro?{" "}
          <Link
            href="/login"
            className="font-bold text-amber-400 hover:text-amber-300 transition inline-flex items-center gap-1"
          >
            Acessar conta existente
          </Link>
        </p>
      </div>
    </div>
  );
}
