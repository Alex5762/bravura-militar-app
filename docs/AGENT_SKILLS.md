# 🛡️ Agent Skills Autorizadas — Bravura Militar

Este documento registra as **Agent Skills oficiais e homologadas** para o desenvolvimento da plataforma **Bravura Militar**, estabelecendo as regras de uso, escopo e conformidade com a arquitetura do projeto.

---

## 1. Regra de Governança de Skills

Conforme estabelecido na governança do projeto:
- **Apenas skills autorizadas** podem ser configuradas no workspace (`.agents/skills/`).
- Não é permitida a instalação em lote de coleções de terceiros ou frameworks não relacionados à stack.
- Cada skill deve atuar em conformidade estrita com `ARCHITECTURE.md` e `docs/GOVERNANCA.md`.

---

## 2. Inventário de Skills Homologadas

| # | Skill | Diretório | Função e Escopo |
|---|---|---|---|
| **1** | **`supabase-official`** | `.agents/skills/supabase-official/` | Padrões canônicos de `@supabase/ssr` para Next.js 14 App Router, separação de clientes (`client.ts`, `server.ts`, `middleware.ts`), autenticação, cookies e acesso direto via RLS. |
| **2** | **`postgresql-supabase-best-practices`** | `.agents/skills/postgresql-supabase-best-practices/` | Boas práticas de PostgreSQL 15, políticas de Row Level Security (RLS `auth.uid()`), triggers PL/pgSQL com `SECURITY DEFINER` para `user_stats` e versionamento de migrations idempotentes. |
| **3** | **`react-nextjs-best-practices`** | `.agents/skills/react-nextjs-best-practices/` | Padrões de engenharia para Next.js 14 App Router e React 18: Server Components por padrão, Client Components isolados nas folhas da árvore, fronteiras de `<Suspense>`, Tailwind CSS acessível e WCAG AAA. |
| **4** | **`systematic-debugging`** | `.agents/skills/systematic-debugging/` | Metodologia em 4 fases para investigação de causa-raiz antes de propor qualquer correção em bugs, builds ou testes, impedindo correções superficiais ou regressões. |
| **5** | **`security-review`** | `.agents/skills/security-review/` | Auditoria contínua de segurança de APIs e banco: prevenção de Open Redirect, isolamento estrito por RLS, validação de inputs e blindagem contra vazamento de credenciais no cliente. |

---

## 3. Skills Rejeitadas e Justificativas

| Categoria | Skills Avaliadas | Motivo da Rejeição |
|---|---|---|
| **Marketing & Growth** | `copywriting`, `email-sequence`, `growth-engine`, `launch-strategy`, `marketing-psychology` | Fora do escopo de engenharia de software e desenvolvimento dos 6 blocos do produto. |
| **SEO & Redes Sociais** | `seo-audit`, `seo-fundamentals`, `seo-image-gen`, `seo-meta-optimizer`, `social-post-writer-seo` | Aplicáveis apenas a campanhas de aquisição orgânica/marketing, não ao código do app. |
| **Infraestrutura Incompatível** | `dbt-bigquery`, `gcp-dataflow`, `gcp-spark`, `dataform-bigquery`, `bigquery-sql` | A infraestrutura do Bravura Militar é baseada exclusivamente em **Vercel + Supabase (PostgreSQL)**, não utilizando pipelines BigQuery/GCP. |
| **Ciência & Bioinformática** | `alphafold`, `chembl_database`, `clinvar`, `pymol`, etc. | Domínio científico incompatível com a plataforma SaaS militar. |

---

## 4. Manutenção e Adições Futuras
A adição de qualquer nova skill ao workspace deve ser precedida de:
1. Identificação da fonte e leitura completa do `SKILL.md`;
2. Verificação de compatibilidade com a stack;
3. Confirmação de ausência de conflitos com as regras de governança;
4. Atualização deste documento e aprovação formal.
