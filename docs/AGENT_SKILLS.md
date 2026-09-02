# 🛡️ Agent Skills Autorizadas — Bravura Militar

Este documento registra as **Agent Skills oficiais e homologadas** para o desenvolvimento e validação do Bravura Militar.

---

## 1. Regra de governança

- Apenas skills autorizadas podem ser configuradas no workspace (`.agents/skills/`).
- Skills não substituem a governança, a arquitetura ou os critérios de aceite.
- Cada skill deve atuar em conformidade com `ARCHITECTURE.md` e `docs/GOVERNANCA.md`.
- A adoção de uma skill não autoriza alteração autônoma de produto ou arquitetura.

---

## 2. Inventário homologado

| # | Skill | Diretório | Função |
|---|---|---|---|
| 1 | `supabase-official` | `.agents/skills/supabase-official/` | Padrões de Supabase/SSR, Auth, cookies, clientes client/server e integração com Next.js. |
| 2 | `postgresql-supabase-best-practices` | `.agents/skills/postgresql-supabase-best-practices/` | PostgreSQL/Supabase, schema, migrations, RLS, policies, triggers, índices e segurança de dados. |
| 3 | `react-nextjs-best-practices` | `.agents/skills/react-nextjs-best-practices/` | React/Next.js App Router, componentes, data fetching, performance e UX técnica. |
| 4 | `systematic-debugging` | `.agents/skills/systematic-debugging/` | Investigação de causa-raiz, diagnóstico e correção estruturada de falhas. |
| 5 | `security-review` | `.agents/skills/security-review/` | Revisão de autenticação, autorização, isolamento, APIs, inputs e exposição de dados. |

> A referência a PostgreSQL nesta documentação é deliberadamente **sem número de versão**. A versão efetiva é a do projeto Supabase live.

---

## 3. Skills por tipo de trabalho

### Fundação e Auth

Prioridade: `supabase-official`, `react-nextjs-best-practices`, `security-review`.

### Banco e persistência

Prioridade: `postgresql-supabase-best-practices`, `supabase-official`, `security-review`.

### UI e experiência

Prioridade: `react-nextjs-best-practices`, com `systematic-debugging` quando houver falhas.

### Bloco 5 — TAF, Pomodoro e Raio-X

Skills críticas:

- `supabase-official`;
- `postgresql-supabase-best-practices`;
- `react-nextjs-best-practices`;
- `systematic-debugging`;
- `security-review`.

Foco:

- dados pessoais;
- isolamento por usuário;
- consistência temporal;
- RLS;
- domínio e regras de cálculo;
- gráficos e UX mobile;
- APIs server-side.

---

## 4. Skills rejeitadas / fora de escopo

Skills de marketing, growth, SEO de aquisição, pipelines BigQuery/GCP e ferramentas científicas não fazem parte da stack ou do escopo técnico do Bravura e não devem ser adicionadas ao workspace sem decisão explícita.

---

## 5. Adição futura

Antes de homologar uma nova skill:

1. identificar a fonte;
2. ler o `SKILL.md` completo;
3. avaliar compatibilidade com a stack;
4. avaliar sobreposição com skills existentes;
5. avaliar segurança e impacto;
6. registrar a decisão;
7. atualizar este documento.
