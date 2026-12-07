# 🪖 Bravura Militar

> Plataforma SaaS de preparação inteligente para concursos militares e de segurança pública.

> **Status do projeto: em desenvolvimento.** A plataforma está sendo construída por etapas, com funcionalidades em diferentes níveis de implementação e validação. A demo e os módulos já existentes não significam que o produto esteja finalizado.

## 🎯 Visão do produto

O **Bravura Militar** combina preparação acadêmica, prática, acompanhamento de desempenho e inteligência artificial em uma única plataforma.

A proposta inclui trilhas por edital, questões e simulados, caderno de erros, flashcards, redação, IA assistente, Centro TAF, Pomodoro, Raio-X do edital, assinatura e certificação.

> **Importante:** esta lista representa a visão do produto. O estado real de implementação é controlado pelo roadmap abaixo e pelas validações em `docs/VALIDACOES/`.

---

## 🧭 Estado atual — 02/09/2026

O projeto está em **Bloco 5 — Centro TAF, Pomodoro & Raio-X**.

### Bloco 5

- 🟢 **TAF 5.14.17 — funcionalmente aprovado**.
- 🟡 **Pomodoro — fundação implementada**, incluindo domínio, tipos, application, repository server-side e API de sessões.
- ⬜ **Pomodoro UI/timer visual — próximo passo**.
- ⬜ **Raio-X do edital — ainda não iniciado nesta etapa**.
- ⬜ **Integração final com dashboard — ainda não concluída**.
- ⬜ **Validação formal completa do Bloco 5 — pendente**.

O TAF possui contrato canônico próprio em `docs/TAF_CANONICAL.md`. O Pomodoro possui contrato de implementação registrado em `docs/VALIDACOES/POMODORO_5_IMPLEMENTACAO.md`.

---

## 🏗️ Arquitetura

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS
- Supabase Auth
- Supabase PostgreSQL
- Row Level Security (RLS)
- Supabase Storage / Realtime conforme necessidade
- APIs server-side do Next.js

A arquitetura técnica vigente está em [`ARCHITECTURE.md`](./ARCHITECTURE.md).

As regras de execução estão em [`docs/GOVERNANCA.md`](./docs/GOVERNANCA.md).

---

## 🗄️ Estado do banco

O schema live do Supabase é a autoridade para tabelas, colunas, constraints e políticas.

Atualmente existem **29 tabelas públicas**, incluindo os domínios de autenticação/perfil, cursos, questões, simulados, erros, flashcards, redações, IA, aprendizagem, TAF, estudo e fontes de prova.

O Bloco 5 adicionou/usa principalmente:

- `taf_profiles`
- `taf_tests`
- `taf_criteria`
- `taf_results`
- `study_sessions`
- `exam_sources`

O histórico de migrations aplicadas no Supabase live inclui até o momento:
- `001` a `013`: schema base, cursos, questões, redações, evidências de aprendizagem e Centro TAF;
- `014_backfill_exam_sources`: backfill e vinculação de fontes de exame;
- `015_harden_plan_courses_and_learning_rpcs` (P0-01): RLS em `plan_courses`, separação de preview em `lessons` e proteção de RPCs;
- `016_harden_remaining_security_definer` (P0-02): `search_path = pg_catalog, public, pg_temp` e restrição de privilégios em triggers e funções `SECURITY DEFINER`;
- `017_harden_exam_authority_and_user_stats` (P0-03A): autoridade server-side sobre sessões de prova, respostas e estatísticas;
- `018_harden_essay_and_ai_authority` (P0-03B): autoridade server-side sobre avaliação de redações (`essays`) e mensagens/tokens de assistente (`ai_messages`), com `ai_conversations` mantida sem alterações.

Todas as migrations acima já se encontram aplicadas no Supabase live e com histórico idêntico sincronizado localmente em `supabase/migrations/`.

### 🛡️ Bloco S — Segurança, Abuso e Hardening
* **Status:** 🟡 Em execução (fase pré-piloto)
* **Natureza:** Bloco transversal focado em governança de segurança, isolamento de dados (RLS), rate limiting, validação de entradas, segurança de IA e gates obrigatórios.
* **Marcos P0 (Supabase Hardening & Autoridade Server-side):** P0-01, P0-02 e P0-03A validados (🟢); P0-03B implementado e validado localmente (🟡), com migration 018 ativa no live e homologação final aguardando deploy e smoke real em produção.
* **Documentação Canônica:** [`docs/SEGURANCA/BLOCO_S_SEGURANCA_ABUSO_HARDENING.md`](./docs/SEGURANCA/BLOCO_S_SEGURANCA_ABUSO_HARDENING.md).

---

# 🧱 Roadmap de implementação

```text
BLOCO 1 → BLOCO 2 → BLOCO 3 → BLOCO 4 → BLOCO 5 → BLOCO 6
```

- **Bloco 1 — Fundação & Autenticação:** 🟢 Validado
- **Bloco 2 — Cursos & Player:** 🟢 Validado
- **Bloco 3 — Simulados, Erros & Flashcards:** 🟡 Implementado / validação formal conforme registros
- **Bloco 4 — Redação & IA:** 🟡 Implementado / auditoria e evidências ainda controladas pelos documentos de validação
- **Bloco 5 — TAF, Pomodoro & Raio-X:** 🟡 Em execução
- **Bloco 6 — Billing & Certificados:** ⬜ Planejado

> Os relatórios históricos de execução não são reescritos para fingir que sempre refletiram o estado atual. O estado vigente deve ser lido neste README, na arquitetura atual e nos documentos canônicos/validações correspondentes.

---

## 📚 Documentação

### Fontes principais

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — arquitetura técnica vigente e schema de referência.
- [`PLANO_EXECUTIVO_BRAVURA_MILITAR.md`](./PLANO_EXECUTIVO_BRAVURA_MILITAR.md) — visão do produto, estratégia e roadmap.
- [`docs/GOVERNANCA.md`](./docs/GOVERNANCA.md) — regras de execução.
- [`docs/AGENT_SKILLS.md`](./docs/AGENT_SKILLS.md) — skills homologadas.
- [`docs/VALIDACOES/MATRIZ_SKILLS_POR_BLOCO.md`](./docs/VALIDACOES/MATRIZ_SKILLS_POR_BLOCO.md) — participação das skills por bloco.
- [`docs/TAF_CANONICAL.md`](./docs/TAF_CANONICAL.md) — contrato canônico do TAF.
- [`docs/VALIDACOES/TAF_5_14_17_VALIDACAO.md`](./docs/VALIDACOES/TAF_5_14_17_VALIDACAO.md) — validação do TAF.
- [`docs/VALIDACOES/POMODORO_5_IMPLEMENTACAO.md`](./docs/VALIDACOES/POMODORO_5_IMPLEMENTACAO.md) — estado e contrato do Pomodoro.
- [`docs/SEGURANCA/BLOCO_S_SEGURANCA_ABUSO_HARDENING.md`](./docs/SEGURANCA/BLOCO_S_SEGURANCA_ABUSO_HARDENING.md) — governança, matriz de controles e hardening do Bloco S.

### Regra documental

Documentação histórica permanece como histórico. Documentos operacionais devem refletir o estado real atual.

Quando houver conflito entre documentação e implementação, a divergência deve ser registrada e resolvida segundo `docs/GOVERNANCA.md`.

---

## 🔐 Regra de status

- 📝 **Planejado** — definido, mas não implementado.
- 🟡 **Implementado** — existe no código, mas ainda não foi formalmente validado.
- 🟢 **Validado** — passou pela revisão definida para o bloco.

**Código criado não equivale automaticamente a funcionalidade concluída.**

---

## 🧭 Princípios

1. Produto antes de código.
2. Blocos em ordem.
3. Arquitetura como referência viva.
4. Segurança desde a implementação.
5. Mobile-first.
6. Simplicidade e mudanças incrementais.
7. Validação contínua.
8. IA como ferramenta pedagógica, não como autoridade do produto.
9. Dados reais e resultados declarados devem ser distinguidos de medições oficiais.
10. Documentação deve acompanhar a realidade sem apagar o histórico.

---

## 🚧 Próximo marco

**Concluir a implementação visual do Pomodoro → validar o fluxo completo → revisar Raio-X → integrar Bloco 5 → executar validação formal e documentação de fechamento.**
