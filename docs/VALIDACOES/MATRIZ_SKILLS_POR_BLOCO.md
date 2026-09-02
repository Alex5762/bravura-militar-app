# 🪖 Matriz de Agent Skills por Bloco — Bravura Militar

**Status:** 🟢 Homologada e sincronizada com o estado operacional atual  
**Data da atualização:** 02/09/2026

## 1. Objetivo

Definir quais Agent Skills devem participar da implementação e da validação de cada bloco do Bravura Militar.

As skills fornecem conhecimento técnico e métodos de revisão. Elas **não substituem** a governança, arquitetura, critérios de aceite ou decisões específicas do produto.

A autoridade do projeto permanece, nesta ordem:

1. `docs/GOVERNANCA.md`;
2. `ARCHITECTURE.md`;
3. plano executivo e especificação do bloco;
4. critérios de aceite e validações registradas;
5. Agent Skills homologadas.

## 2. Skills homologadas atualmente

- `supabase-official` — Auth, integração Supabase, SSR, sessão e práticas gerais do Supabase.
- `postgresql-supabase-best-practices` — schema, migrations, RLS, policies, triggers, índices e segurança de dados.
- `react-nextjs-best-practices` — React/Next.js, App Router, componentes, data fetching, UX técnica e performance.
- `systematic-debugging` — investigação estruturada, isolamento de causa raiz e correção sem mascarar falhas.
- `security-review` — revisão de autenticação, autorização, exposição de dados, entradas, APIs e superfícies de ataque.

## 3. Matriz de participação

| Skill | Bloco 1 | Bloco 2 | Bloco 3 | Bloco 4 | Bloco 5 | Bloco 6 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Supabase | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 |
| PostgreSQL / Supabase DB | 🟢 | 🔴 | 🟢 | 🟢 | 🟢 | 🟢 |
| React / Next.js | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 |
| Systematic Debugging | 🟡 | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 |
| Security Review | 🟢 | 🔴 | 🟢 | 🔴 | 🟢 | 🔴 |

**Legenda:**
- 🟢 Obrigatória na validação do bloco.
- 🟡 Recomendada/condicional.
- 🔴 Obrigatória quando o bloco tocar diretamente o domínio indicado; no Bloco 2 e demais blocos, a revisão deve ser aplicada especialmente aos pontos de banco/segurança que existirem.

**Regra prática:** os marcadores 🔴 representam uma revisão crítica obrigatória do domínio, mesmo que a skill não seja necessária para toda a implementação do bloco.

## 4. Aplicação por bloco

### Bloco 1 — Fundação Visual & Autenticação

**Skills de validação:** Supabase, PostgreSQL/Supabase DB, React/Next.js e Security Review. Systematic Debugging quando houver falhas.

Foco:
- Auth e sessão;
- middleware;
- RLS;
- perfil do usuário;
- redirects;
- shell e navegação;
- responsividade.

**Status atual:** 🟢 Validado.

### Bloco 2 — Hub Principal, Cursos & Player

**Skills críticas:** Supabase, PostgreSQL/Supabase DB, React/Next.js, Security Review e Systematic Debugging para correções.

Foco:
- catálogo e autorização por plano;
- RLS de cursos, módulos e aulas;
- progresso e persistência;
- tratamento de erros de banco;
- player e estados de UI;
- acesso indevido a conteúdo;
- renderização segura de conteúdo.

**Status atual:** 🟢 Validado.

> O status verde representa a validação formal registrada para o Bloco 2. Eventuais melhorias ou hardening posteriores devem ser documentados como evolução, sem reabrir retroativamente o resultado histórico da validação.

### Bloco 3 — Simulados, Caderno de Erros & Flashcards

**Skills críticas:** Supabase, PostgreSQL/Supabase DB, React/Next.js, Systematic Debugging e Security Review.

Foco:
- sessões de prova;
- respostas e histórico;
- cronômetro;
- caderno de erros;
- flashcards/SRS;
- isolamento de dados;
- integridade das respostas.

**Status atual:** 🟡 Implementado / validação formal conforme registros do bloco.

### Bloco 4 — Oficina de Redação & IA Assistente

**Skills críticas:** Supabase, React/Next.js, Security Review e Systematic Debugging. PostgreSQL quando houver alterações no schema/persistência.

Foco:
- streaming;
- APIs;
- rate limiting;
- histórico;
- dados privados;
- entradas do usuário;
- segurança de integrações com IA.

**Status atual:** 🟡 Implementado / validação e evidências mantidas nos registros do bloco.

### Bloco 5 — Centro TAF, Pomodoro & Raio-X

**Skills críticas:** Supabase, PostgreSQL/Supabase DB, React/Next.js, Systematic Debugging e Security Review.

Foco:
- registros pessoais;
- agregações estatísticas;
- evolução;
- permissões;
- consistência dos dados;
- gráficos e estados de interface;
- persistência das sessões de foco.

**Status atual:** 🟡 Em execução.

**Estado técnico atual:** TAF 5.14.17 está funcionalmente aprovado; a fundação do Pomodoro está implementada e registrada em `docs/VALIDACOES/POMODORO_5_IMPLEMENTACAO.md`. A UI/timer visual, hardening do fluxo e validação formal do bloco ainda não estão fechados. Raio-X não foi iniciado nesta etapa.

### Bloco 6 — Billing & Certificação

**Skills críticas:** Supabase, PostgreSQL/Supabase DB, React/Next.js, Systematic Debugging e Security Review.

Foco:
- assinaturas;
- webhooks;
- idempotência;
- autorização por plano;
- certificados;
- QR Code e validação pública;
- proteção contra manipulação de status/comprovantes.

**Status atual:** ⬜ Planejado.

## 5. Gate obrigatório de validação

Um bloco **não pode ser marcado como 🟢 Validado** apenas porque a implementação terminou ou porque o executor declarou sucesso.

Antes da validação final, o relatório do bloco deve registrar:

1. quais skills obrigatórias foram utilizadas;
2. o que cada skill revisou;
3. problemas encontrados;
4. correções realizadas;
5. testes executados;
6. pendências não bloqueadoras;
7. resultado final por critério de aceite.

A revisão deve analisar o **código e o comportamento**, não apenas o texto produzido pela IA.

## 6. Regra de não sobreposição

Uma skill não ganha autoridade para alterar arquitetura ou produto apenas por estar instalada.

Se uma recomendação de skill entrar em conflito com a documentação do Bravura, o conflito deve ser registrado e resolvido segundo a governança do projeto.

Novas skills só entram quando houver necessidade real de um bloco futuro e após avaliação de origem, escopo, qualidade, segurança e possível sobreposição.

## 7. Evolução da matriz

Esta matriz deve ser atualizada quando:

- uma nova skill for homologada;
- uma skill deixar de ser utilizada;
- um bloco ganhar uma integração que exija nova revisão;
- uma experiência de validação revelar uma lacuna nas skills atuais;
- o status operacional de um bloco mudar.

**Não instalar coleções inteiras por conveniência. Preferir adoção incremental e justificada.**

> **Nota de sincronização:** esta matriz é um documento operacional atual. Relatórios de validação datados permanecem como evidência histórica e não devem ser reescritos apenas para acompanhar mudanças posteriores.
