---
name: supabase-official
description: "Padrões oficiais do Supabase SSR, Auth, Database, Storage e Realtime para Next.js 14 App Router"
risk: low
source: "Bravura Militar Architecture & Supabase SSR Official Specification"
---

# Supabase Official Best Practices — Bravura Militar

## 1. Visão Geral e Princípios
O **Bravura Militar** utiliza o Supabase como backend unificado (Auth, PostgreSQL, RLS, Storage, Realtime e Database Triggers). Toda interação com o Supabase deve respeitar os limites de execução entre cliente e servidor utilizando o pacote oficial `@supabase/ssr`.

---

## 2. Padrões de Criação de Clientes Supabase

### A. Client Components (Navegador)
- Utilizar sempre `createBrowserClient` de `@supabase/ssr`.
- Arquivo central: `src/lib/supabase/client.ts`.
- Exemplo:
  ```typescript
  import { createBrowserClient } from '@supabase/ssr';
  export function createClient() {
    return createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  ```

### B. Server Components & Server Actions (Servidor)
- Utilizar `createServerClient` de `@supabase/ssr` com cookies de `next/headers`.
- Arquivo central: `src/lib/supabase/server.ts`.
- Nunca chamar `cookies().set()` dentro de Server Components puros durante o render.

### C. Middleware (Sessão & Cookies)
- Utilizar `createServerClient` com os métodos `get`, `set` e `remove` repassados para `NextRequest` e `NextResponse`.
- Arquivo central: `src/lib/supabase/middleware.ts`.
- Garante o refresh automático do JWT de autenticação em todas as requisições.

---

## 3. Autenticação & Sessão
1. **Login & Cadastro:**
   - E-mail e senha via `supabase.auth.signInWithPassword` e `supabase.auth.signUp`.
   - Sempre passar metadados iniciais (`options: { data: { name, target_exam } }`).
2. **Logout:**
   - Executar `supabase.auth.signOut()` seguido de `router.push('/login')` e `router.refresh()`.
3. **Persistência de Sessão:**
   - Sessões gerenciadas via cookies HTTP (SSR), nunca via tokens expostos em localStorage inseguro.

---

## 4. Consulta de Dados e RLS
- Consultas protegidas devem ser realizadas preferencialmente via Supabase Client no frontend respeitando as policies RLS configuradas no PostgreSQL.
- API Routes (`/api/*`) são reservadas exclusivamente para operações confidenciais que demandam secrets (ex: chaves de IA Gemini, Webhooks Stripe).
