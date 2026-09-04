import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cria um cliente Supabase com a Service Role Key para operações administrativas
 * exclusivamente no servidor (API routes / Server Actions).
 * 
 * Regras de Segurança Estritas:
 * - Nunca expor SUPABASE_SERVICE_ROLE_KEY ao cliente ou prefixar com NEXT_PUBLIC_.
 * - Nunca importar este helper em Client Components.
 * - Falhar de forma estrita caso a chave não esteja configurada (sem fallback para anon key).
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Configuração ausente: NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não definidos no ambiente do servidor."
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
