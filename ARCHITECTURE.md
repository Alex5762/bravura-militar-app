# 🏗️ Arquitetura Técnica — Bravura Militar

> Documento de referência da arquitetura vigente. Visão comercial, preços e roadmap de produto permanecem no `PLANO_EXECUTIVO_BRAVURA_MILITAR.md`; este arquivo descreve a implementação e os contratos técnicos atuais.

## 1. Arquitetura de alto nível

O Bravura utiliza Next.js 14 App Router na aplicação e Supabase como backend de dados/autenticação.

```text
Next.js App Router
├── Server Components
├── Client Components somente onde há interação
└── API Routes server-side
        │
        └── Application / Domain / Repositories
                    │
                    └── Supabase Auth + PostgreSQL
```

Princípio:

> **Banco persiste. Repository acessa. Domínio calcula. UI apresenta.**

### Regras

- autenticação deve ser resolvida no servidor quando o fluxo for protegido;
- dados pertencentes ao aluno devem ser isolados por usuário;
- RLS é parte da segurança, não substituto de validação de entrada;
- API Routes não devem concentrar regras de domínio complexas;
- Client Components devem permanecer nas folhas interativas da árvore;
- não adicionar infraestrutura sem necessidade comprovada.

## 2. Stack vigente

| Camada | Tecnologia |
|---|---|
| Aplicação | Next.js 14 / App Router |
| UI | React 18 + TypeScript + Tailwind CSS |
| Auth | Supabase Auth |
| Banco | Supabase PostgreSQL |
| Segurança | RLS + validação server-side |
| Deploy | Vercel |
| IA | integração server-side com provedor configurado |

> A versão exata do PostgreSQL é a do projeto Supabase live e deve ser consultada no ambiente, não inferida de documentação histórica.

## 3. Banco de dados — fonte de verdade

O **schema live do Supabase** é a autoridade para nomes de tabelas, colunas, tipos, constraints, FKs e políticas.

O projeto possui atualmente **29 tabelas públicas**. Os principais domínios são:

### Identidade e comercial
- `users`
- `plans`
- `plan_courses`
- `subscriptions`
- `user_stats`

### Conteúdo e progresso
- `courses`
- `modules`
- `lessons`
- `user_progress`

### Questões e provas
- `questions`
- `exam_sessions`
- `exam_answers`
- `exam_sources`
- `error_notebook`

### Flashcards
- `flashcard_decks`
- `flashcards`
- `user_flashcard_progress`

### Redação e IA
- `essay_themes`
- `essays`
- `ai_conversations`
- `ai_messages`

### Aprendizagem
- `skills`
- `learning_evidence`
- `skill_mastery`

### Centro TAF
- `taf_profiles`
- `taf_tests`
- `taf_criteria`
- `taf_results`

### Produtividade
- `study_sessions`

## 4. Contrato do TAF

O TAF não utiliza mais o modelo legado `taf_logs`.

A estrutura vigente é:

```text
user
 └── taf profile
      ├── taf tests
      │    └── taf criterion
      └── taf results
```

O contrato completo está em [`docs/TAF_CANONICAL.md`](./docs/TAF_CANONICAL.md).

Regras centrais:

- resultado é declarado pelo aluno;
- `source` distingue `manual`, `watch`, `external_app` e `official_test`;
- a UI V1 expõe registro manual;
- registro manual não é medição oficial;
- resultados são append-only no fluxo V1;
- métricas são calculadas conforme a direção do critério;
- não há previsão de aprovação, diagnóstico, ranking físico ou prescrição automática.

## 5. Pomodoro

O Pomodoro utiliza `study_sessions` como persistência das sessões de foco.

```text
UI Timer
   ↓
API /api/pomodoro/sessions
   ↓
Application
   ↓
Pomodoro Domain + Server Repository
   ↓
study_sessions
```

Contrato atual:

- foco: 25 minutos;
- pausa: 5 minutos;
- pausa não gera `study_sessions`;
- cada ciclo de foco gera uma sessão persistida;
- `net_duration_seconds` é calculado no servidor a partir dos timestamps;
- status: `completed` ou `interrupted`;
- `module_id` é opcional;
- histórico é isolado pelo usuário autenticado;
- registros são append-only;
- o dashboard deve derivar horas líquidas das sessões, não tratar o timer visual como fonte de verdade.

A implementação atual está registrada em [`docs/VALIDACOES/POMODORO_5_IMPLEMENTACAO.md`](./docs/VALIDACOES/POMODORO_5_IMPLEMENTACAO.md).

## 6. API server-side

Rotas protegidas devem seguir o padrão:

```text
Request
  ↓
authentication
  ↓
input validation
  ↓
application use case
  ↓
repository/domain
  ↓
response
```

O Pomodoro possui:

- `GET /api/pomodoro/sessions`
- `POST /api/pomodoro/sessions`

A rota POST aceita ações `start`, `finish` e `interrupt`. A autenticação e o cálculo/persistência pertencem ao lado servidor.

## 7. Segurança e RLS

A segurança é parte da arquitetura desde a implementação.

Requisitos:

- usuário autenticado não pode acessar registros de outro usuário;
- APIs protegidas não devem aceitar `userId` arbitrário como autoridade;
- entradas devem ser validadas antes da persistência;
- secrets nunca devem ser enviados ao cliente;
- conteúdo premium deve depender de autorização real;
- mudanças de schema devem revisar RLS e políticas correspondentes.

### Pendência conhecida

No Supabase live, `public.plan_courses` está atualmente com **RLS desabilitado**. Esta é uma pendência crítica de hardening. A correção não deve ser aplicada sem definir as políticas necessárias, pois habilitar RLS sem policies pode bloquear o funcionamento legítimo.

## 8. Migrations

As migrations representam evolução do schema e devem ser tratadas como histórico versionado.

A migration do Bloco 5 relacionada ao TAF/Pomodoro é histórica e não deve ser reaplicada cegamente ao banco live. Sempre comparar migration, schema live e estado documentado antes de alterar o banco.

## 9. Testes e validação

O projeto diferencia implementação, validação estrutural, validação funcional, validação de segurança e validação de UX.

O projeto atualmente não possui Vitest configurado no `package.json`. Portanto, não declarar cobertura automatizada onde ela não existe. Validações que ainda dependem de inspeção estática ou execução manual devem ser registradas explicitamente.

## 10. Documentação

Fontes principais:

- `README.md` — estado operacional atual e roadmap;
- `ARCHITECTURE.md` — arquitetura técnica vigente;
- `PLANO_EXECUTIVO_BRAVURA_MILITAR.md` — visão e plano diretor;
- `docs/GOVERNANCA.md` — regras de execução;
- `docs/AGENT_SKILLS.md` — skills homologadas;
- `docs/VALIDACOES/` — evidências e auditorias;
- `docs/TAF_CANONICAL.md` — contrato canônico do TAF.

Documentos históricos não devem ser reescritos para parecerem atuais. Quando uma decisão mudar, atualizar a fonte operacional vigente e registrar a evolução quando necessário.
