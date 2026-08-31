# 🏗️ Arquitetura Completa — Bravura Militar (v3 · Supabase + Conteúdo + Pedagogia)

> Documento de referência técnica para o projeto completo da plataforma Bravura Militar.
> **v3:** Inclui pipeline de produção de conteúdo, metodologia pedagógica, novas ferramentas e sistema de certificados.

---

## 1. Visão Geral do Produto

**Bravura Militar** é uma plataforma SaaS de preparação para concursos militares e de segurança pública, com modelo de assinatura mensal.

### O que o produto faz:
- Cursos preparatórios com trilhas organizadas pelo edital de cada concurso
- IA Assistente 24/7 para tira-dúvidas, resolução de questões e recomendações
- Gerador de provas/simulados baseados em questões das bancas
- Caderno de Erros inteligente com simulados automáticos de recuperação
- Flashcards com repetição espaçada (modo Anki) para memorização ativa
- Oficina de redação com correção automatizada pela IA no espelho da banca
- Preparação física (TAF) com planilhas de periodização em 3 fases
- Raio-X do Edital (incidência estatística) + Modo Pomodoro
- Sistema de Certificados de Conclusão (Cursos Livres) com validação por QR Code
- Dashboard de desempenho com métricas de evolução em tempo real

### Concursos cobertos:

| Categoria | Concursos |
|-----------|-----------|
| Forças Armadas | ESA, EsPCEx, EEAr |
| Carreiras Policiais | Soldado PM, CFO PM, Polícia Civil |
| Bombeiros | Soldado CBM, Oficial CBM |

### Planos de mensalidade:

| Plano | Preço | Acesso |
|-------|-------|--------|
| Curso ESA | R\$ 47/mês | 1 curso + IA + redação + TAF |
| Combo Forças Armadas | R\$ 67/mês | ESA + EsPCEx + EEAr |
| Acesso Total | R\$ 87/mês | Todo o catálogo |

---

## 2. Arquitetura de Alto Nível

> [!IMPORTANT]
> Com Supabase, o projeto inteiro roda em **2 serviços**: Vercel (frontend) + Supabase (backend completo).
> Não há servidor dedicado para gerenciar, não há Redis, não há Docker.

```mermaid
graph TB
    subgraph VERCEL["☁️ Vercel"]
        NEXT["Next.js App Router"]
        API_ROUTES["API Routes<br/>(Proxy IA, lógica protegida)"]
        SSR["Server Components<br/>(Cursos, Dashboard)"]
    end

    subgraph SUPA["🟢 Supabase"]
        AUTH["Supabase Auth<br/>(Login, Sessões, JWT)"]
        DB["PostgreSQL<br/>(Cursos, Questões, Progresso)"]
        RLS["Row Level Security<br/>(Controle por plano)"]
        REALTIME["Supabase Realtime<br/>(Chat IA, Status Redação)"]
        STORAGE["Supabase Storage<br/>(PDFs, Vídeos, Materiais)"]
        EDGE["Edge Functions<br/>(Webhooks, Jobs Pesados)"]
        DBFUNC["Database Functions<br/>(Triggers, Agregações)"]
    end

    subgraph EXT["🔌 Serviços Externos"]
        GEMINI["Google Gemini API<br/>(IA Assistente)"]
        STRIPE["Stripe<br/>(Mensalidades)"]
        RESEND["Resend<br/>(E-mails)"]
    end

    NEXT --> AUTH
    NEXT --> DB
    SSR --> DB
    API_ROUTES --> GEMINI
    API_ROUTES --> DB
    STRIPE -->|webhook| API_ROUTES
    API_ROUTES --> STRIPE

    DB --> RLS
    DB --> DBFUNC
    NEXT --> REALTIME
    NEXT --> STORAGE

    EDGE --> DB
    EDGE --> GEMINI
    EDGE --> RESEND
```

### Domínios sugeridos:

| Serviço | URL |
|---------|-----|
| Landing Page (Astro) | `bravuramilitar.com.br` |
| Plataforma do Aluno (Next.js) | `app.bravuramilitar.com.br` |
| Supabase (automático) | `xxxx.supabase.co` |

---

## 3. Stack Tecnológica

### Frontend + Backend Unificado (Next.js)

| Tecnologia | Razão |
|------------|-------|
| **Next.js 14+ (App Router)** | SSR, Server Components, API Routes, middleware de auth |
| **TypeScript** | Tipagem forte, menos bugs |
| **Tailwind CSS** | Estilização rápida e consistente |
| **shadcn/ui** | Componentes acessíveis (dialog, tabs, cards, forms) |
| **Recharts** | Gráficos do dashboard |
| **React Query (TanStack)** | Cache e sincronização de dados |
| **Zustand** | Estado global leve (sidebar, preferences) |

### Backend — Supabase (tudo integrado)

| Serviço Supabase | Substitui | Uso no Bravura |
|-------------------|-----------|----------------|
| **Supabase Auth** | Clerk | Login e-mail/senha, Google, recuperação de senha, sessões JWT |
| **Supabase PostgreSQL** | Railway PostgreSQL | Banco relacional completo (cursos, questões, progresso, planos) |
| **Supabase Realtime** | Redis + WebSocket | Listeners no chat IA, status de redação, notificações |
| **Supabase Storage** | Cloudflare R2 | PDFs, vídeos, vade mecum, imagens de perfil |
| **Supabase Edge Functions** | Fastify + BullMQ | Jobs pesados (ex.: correção de redação) |
| **Row Level Security (RLS)** | Middleware de auth | Controle de acesso por plano direto no banco |
| **Database Functions (PL/pgSQL)** | Services no Fastify | Triggers, agregações, cálculos do dashboard |

### Serviços Externos (não muda)

| Serviço | Uso |
|---------|-----|
| **Google Gemini API** | IA Assistente (chat, provas, redação) |
| **Stripe** | Checkout, assinatura mensal, portal do cliente, webhooks |
| **Resend** | E-mails transacionais (free tier: 3k/mês) |

---

## 4. Banco de Dados — Schema PostgreSQL (Supabase)

> [!NOTE]
> O schema é **idêntico** à versão anterior — porque o Supabase **é** PostgreSQL.
> A diferença é que agora temos RLS policies e database functions nativos.

### Diagrama ER

```mermaid
erDiagram
    users ||--o{ subscriptions : "tem"
    users ||--o{ user_progress : "registra"
    users ||--o{ exam_sessions : "faz"
    users ||--o{ essays : "escreve"
    users ||--o{ taf_logs : "treina"
    users ||--o{ ai_conversations : "conversa"

    subscriptions }o--|| plans : "referencia"

    courses ||--o{ modules : "contém"
    modules ||--o{ lessons : "contém"
    lessons ||--o{ user_progress : "rastreia"

    courses ||--o{ question_banks : "alimenta"
    question_banks ||--o{ questions : "contém"
    questions ||--o{ exam_questions : "compõe"
    exam_sessions ||--o{ exam_questions : "inclui"
    exam_sessions ||--o{ exam_answers : "registra"
    exam_questions ||--o{ exam_answers : "responde"

    plans ||--o{ plan_courses : "libera"
    courses ||--o{ plan_courses : "pertence"

    users {
        uuid id PK "= auth.users.id do Supabase"
        string name
        string email UK
        string phone
        string avatar_url
        enum role "student | admin"
        timestamp created_at
        timestamp updated_at
    }

    plans {
        uuid id PK
        string name "ESA | Combo Forcas | Acesso Total"
        string slug UK
        int price_cents "4700 | 6700 | 8700"
        string stripe_price_id
        string description
        boolean is_active
        timestamp created_at
    }

    plan_courses {
        uuid id PK
        uuid plan_id FK
        uuid course_id FK
    }

    subscriptions {
        uuid id PK
        uuid user_id FK
        uuid plan_id FK
        enum status "active | cancelled | past_due | trialing"
        string stripe_subscription_id UK
        timestamp trial_ends_at
        timestamp current_period_start
        timestamp current_period_end
        timestamp cancelled_at
        timestamp created_at
    }

    courses {
        uuid id PK
        string name "Preparatorio ESA"
        string slug UK
        string category "forcas_armadas | policiais | bombeiros"
        string description
        string cover_image_url
        string target_exam "ESA | EsPCEx | EEAr | PM | CBM"
        int total_lessons
        boolean is_published
        int sort_order
        timestamp created_at
    }

    modules {
        uuid id PK
        uuid course_id FK
        string name "Matematica - Geometria Plana"
        string slug
        int sort_order
        timestamp created_at
    }

    lessons {
        uuid id PK
        uuid module_id FK
        string title "Triangulos - Congruencia e Semelhanca"
        string slug
        enum type "video | text | pdf | exercise"
        string video_url
        string content_html
        string pdf_url
        int duration_seconds
        int sort_order
        boolean is_free_preview
        timestamp created_at
    }

    user_progress {
        uuid id PK
        uuid user_id FK
        uuid lesson_id FK
        boolean completed
        int watch_seconds
        timestamp completed_at
        timestamp last_accessed_at
    }

    question_banks {
        uuid id PK
        uuid course_id FK
        string name "ESA 2018-2025 Matematica"
        string exam_source "ESA | EsPCEx | EEAr | PM"
        int exam_year
        timestamp created_at
    }

    questions {
        uuid id PK
        uuid bank_id FK
        string subject "matematica | portugues | historia | geografia | ingles | fisica | quimica"
        string topic "geometria_plana | funcoes | concordancia_verbal"
        enum difficulty "facil | medio | dificil"
        text statement
        jsonb options "array de alternativas"
        int correct_option_index
        text explanation
        string source_exam "ESA 2023"
        int recommended_seconds
        timestamp created_at
    }

    exam_sessions {
        uuid id PK
        uuid user_id FK
        string exam_type "simulado | treino_rapido | prova_anterior"
        string target_exam "ESA | EsPCEx"
        jsonb filters "filtros usados"
        int total_questions
        int correct_count
        int time_limit_seconds
        int time_spent_seconds
        float score_percentage
        timestamp started_at
        timestamp finished_at
    }

    exam_answers {
        uuid id PK
        uuid session_id FK
        uuid question_id FK
        int selected_option
        boolean is_correct
        int time_spent_seconds
        timestamp answered_at
    }

    essays {
        uuid id PK
        uuid user_id FK
        string target_exam "ESA | PM"
        string theme
        text student_text
        jsonb ai_evaluation "notas por criterio, parecer"
        float total_score
        enum status "pending | evaluating | evaluated | error"
        timestamp submitted_at
        timestamp evaluated_at
    }

    taf_logs {
        uuid id PK
        uuid user_id FK
        string target_exam "ESA | PM | CBM"
        int phase "1 | 2 | 3"
        int week_number
        jsonb exercises "barra: 4, flexao: 22, corrida_metros: 2300"
        text notes
        date training_date
        timestamp created_at
    }

    ai_conversations {
        uuid id PK
        uuid user_id FK
        string context_type "tira_duvidas | geracao_prova | correcao_redacao | geral"
        uuid context_reference_id
        jsonb messages "array de role/content/timestamp"
        int total_tokens_used
        timestamp created_at
        timestamp updated_at
    }
```

### Tabela Extra: Resumo do Aluno (para dashboard rápido)

> [!TIP]
> Em vez de calcular `AVG()` e `SUM()` toda vez que o aluno abre o dashboard, mantemos uma tabela de resumo atualizada por triggers automáticas do PostgreSQL.

```sql
CREATE TABLE user_stats (
    user_id        UUID PRIMARY KEY REFERENCES users(id),
    total_questions_answered  INT DEFAULT 0,
    total_correct             INT DEFAULT 0,
    total_study_seconds       INT DEFAULT 0,
    total_essays_evaluated    INT DEFAULT 0,
    avg_essay_score           FLOAT DEFAULT 0,
    subjects_breakdown        JSONB DEFAULT '{}',
    -- ex: {"matematica": {"answered": 120, "correct": 98}, "portugues": {...}}
    last_activity_at          TIMESTAMP,
    updated_at                TIMESTAMP DEFAULT NOW()
);
```

**Trigger automático** (atualiza `user_stats` toda vez que o aluno responde uma questão):

```sql
CREATE OR REPLACE FUNCTION update_user_stats_on_answer()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_stats (user_id, total_questions_answered, total_correct)
    VALUES (
        (SELECT user_id FROM exam_sessions WHERE id = NEW.session_id),
        1,
        CASE WHEN NEW.is_correct THEN 1 ELSE 0 END
    )
    ON CONFLICT (user_id) DO UPDATE SET
        total_questions_answered = user_stats.total_questions_answered + 1,
        total_correct = user_stats.total_correct + CASE WHEN NEW.is_correct THEN 1 ELSE 0 END,
        last_activity_at = NOW(),
        updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_stats_on_answer
AFTER INSERT ON exam_answers
FOR EACH ROW EXECUTE FUNCTION update_user_stats_on_answer();
```

### Índices de Performance

```sql
CREATE INDEX idx_user_progress_user_lesson ON user_progress(user_id, lesson_id);
CREATE INDEX idx_exam_answers_session ON exam_answers(session_id);
CREATE INDEX idx_questions_bank_subject ON questions(bank_id, subject);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_source ON questions(source_exam);
CREATE INDEX idx_subscriptions_user_status ON subscriptions(user_id, status);
CREATE INDEX idx_essays_user_status ON essays(user_id, status);
CREATE INDEX idx_ai_conversations_user ON ai_conversations(user_id, created_at DESC);
CREATE INDEX idx_taf_logs_user_date ON taf_logs(user_id, training_date DESC);
```

---

## 5. Row Level Security (RLS) — Controle de Acesso no Banco

> [!IMPORTANT]
> Com RLS, o controle de acesso não fica no código — fica **dentro do PostgreSQL**.
> Mesmo que alguém descubra a URL do Supabase, não consegue acessar dados de outros alunos.

### Políticas Principais

```sql
-- ===== USERS: aluno só vê seus próprios dados =====
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_data" ON users
    FOR ALL USING (auth.uid() = id);

-- ===== COURSES: qualquer aluno autenticado pode ver cursos publicados =====
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "courses_read_published" ON courses
    FOR SELECT USING (is_published = true);

-- ===== LESSONS: só acessar aulas de cursos do seu plano =====
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "lessons_by_plan" ON lessons
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM modules m
            JOIN courses c ON c.id = m.course_id
            JOIN plan_courses pc ON pc.course_id = c.id
            JOIN subscriptions s ON s.plan_id = pc.plan_id
            WHERE m.id = lessons.module_id
              AND s.user_id = auth.uid()
              AND s.status = 'active'
        )
        OR is_free_preview = true
    );

-- ===== QUESTIONS: só ler questões de bancos dos seus cursos =====
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "questions_by_plan" ON questions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM question_banks qb
            JOIN plan_courses pc ON pc.course_id = qb.course_id
            JOIN subscriptions s ON s.plan_id = pc.plan_id
            WHERE qb.id = questions.bank_id
              AND s.user_id = auth.uid()
              AND s.status = 'active'
        )
    );

-- ===== EXAM_SESSIONS: aluno só vê e cria suas próprias provas =====
ALTER TABLE exam_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "exam_sessions_own" ON exam_sessions
    FOR ALL USING (user_id = auth.uid());

-- ===== ESSAYS: aluno só vê e envia suas próprias redações =====
ALTER TABLE essays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "essays_own" ON essays
    FOR ALL USING (user_id = auth.uid());

-- ===== USER_PROGRESS: aluno só rastreia seu próprio progresso =====
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "progress_own" ON user_progress
    FOR ALL USING (user_id = auth.uid());

-- ===== TAF_LOGS: aluno só registra e vê seus treinos =====
ALTER TABLE taf_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "taf_own" ON taf_logs
    FOR ALL USING (user_id = auth.uid());

-- ===== AI_CONVERSATIONS: aluno só vê suas conversas =====
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ai_conversations_own" ON ai_conversations
    FOR ALL USING (user_id = auth.uid());

-- ===== SUBSCRIPTIONS: aluno só vê a própria assinatura =====
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "subscriptions_own" ON subscriptions
    FOR SELECT USING (user_id = auth.uid());

-- ===== ADMIN: bypass total para admins =====
CREATE POLICY "admin_full_access" ON users
    FOR ALL USING (
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
    );
-- (repetir para cada tabela necessária)
```

---

## 6. API — Rotas (Next.js API Routes + Supabase Edge Functions)

> [!NOTE]
> Com Supabase, muitas operações CRUD são feitas **direto do frontend** usando o Supabase Client (protegido pelo RLS).
> As API Routes do Next.js são usadas apenas para lógica que **não pode rodar no client** (proxy da IA, webhooks, jobs pesados).

### O que roda direto no frontend (Supabase Client + RLS)

```typescript
// Exemplos — sem API Route, direto no componente React
const { data: cursos } = await supabase.from('courses').select('*');
const { data: progresso } = await supabase.from('user_progress').select('*');
const { data: provas } = await supabase.from('exam_sessions').select('*').order('started_at', { ascending: false });
const { data: redacoes } = await supabase.from('essays').select('*');
const { data: treinos } = await supabase.from('taf_logs').select('*').order('training_date', { ascending: false });
const { data: stats } = await supabase.from('user_stats').select('*').single();
```

### API Routes do Next.js (lógica protegida no servidor)

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/ai/chat` | Proxy para Gemini (streaming SSE) com rate limiting |
| `POST` | `/api/exams/generate` | Gerar simulado (seleciona questões + cria sessão) |
| `POST` | `/api/essays/evaluate` | Enfileira correção de redação via Gemini |
| `GET` | `/api/dashboard/overview` | Dados agregados do dashboard (Server Component também pode) |
| `GET` | `/api/auth/me` | Dados do usuário + plano ativo + cursos liberados |

### Supabase Edge Functions (webhooks e jobs)

| Função | Trigger | Descrição |
|--------|---------|-----------|
| `POST /api/webhooks/stripe` | HTTP POST (Stripe) | checkout.session.completed, invoice.paid, subscription updated/deleted |
| `evaluate-essay` | Chamado pela API Route | Worker de correção de redação com Gemini |
| `send-welcome-email` | Database Webhook (INSERT em users) | Envia e-mail de boas-vindas via Resend |
| `cleanup-expired-trials` | pg_cron (diário) | Cancela trials de 7 dias expirados |

---

## 7. Estrutura de Pastas — Projeto Unificado (Next.js + Supabase)

> [!TIP]
> Com Supabase, o projeto é **um único repositório**. Não há backend separado.

```
bravura-app/
├── src/
│   ├── app/                              # Next.js App Router
│   │   ├── (auth)/                       # Rotas públicas (sem sidebar)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── cadastro/
│   │   │   │   └── page.tsx
│   │   │   ├── recuperar-senha/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (dashboard)/                  # Rotas protegidas (área do aluno)
│   │   │   ├── layout.tsx                # Sidebar + Header + Auth guard
│   │   │   ├── page.tsx                  # Dashboard (overview)
│   │   │   │
│   │   │   ├── cursos/
│   │   │   │   ├── page.tsx              # Lista de cursos do plano
│   │   │   │   └── [slug]/
│   │   │   │       ├── page.tsx          # Trilha (módulos + aulas)
│   │   │   │       └── aula/
│   │   │   │           └── [lessonId]/
│   │   │   │               └── page.tsx  # Player de aula
│   │   │   │
│   │   │   ├── provas/
│   │   │   │   ├── page.tsx              # Configurar simulado
│   │   │   │   ├── [sessionId]/
│   │   │   │   │   └── page.tsx          # Prova em andamento
│   │   │   │   └── historico/
│   │   │   │       └── page.tsx          # Histórico
│   │   │   │
│   │   │   ├── ia/
│   │   │   │   ├── page.tsx              # Chat com IA
│   │   │   │   └── [conversationId]/
│   │   │   │       └── page.tsx          # Conversa específica
│   │   │   │
│   │   │   ├── redacao/
│   │   │   │   ├── page.tsx              # Listar redações + temas
│   │   │   │   ├── nova/
│   │   │   │   │   └── page.tsx          # Escrever e enviar
│   │   │   │   └── [essayId]/
│   │   │   │       └── page.tsx          # Ver avaliação
│   │   │   │
│   │   │   ├── taf/
│   │   │   │   ├── page.tsx              # Planilha de treino atual
│   │   │   │   ├── registrar/
│   │   │   │   │   └── page.tsx          # Registrar treino
│   │   │   │   └── evolucao/
│   │   │   │       └── page.tsx          # Gráficos
│   │   │   │
│   │   │   ├── desempenho/
│   │   │   │   └── page.tsx              # Dashboard analytics
│   │   │   │
│   │   │   └── perfil/
│   │   │       ├── page.tsx              # Dados pessoais
│   │   │       └── assinatura/
│   │   │           └── page.tsx          # Gerenciar plano
│   │   │
│   │   ├── api/                          # API Routes (só lógica server-side)
│   │   │   ├── ai/
│   │   │   │   └── chat/
│   │   │   │       └── route.ts          # POST: proxy Gemini (SSE)
│   │   │   ├── exams/
│   │   │   │   └── generate/
│   │   │   │       └── route.ts          # POST: gerar simulado
│   │   │   ├── essays/
│   │   │   │   └── evaluate/
│   │   │   │       └── route.ts          # POST: enfileirar correção
│   │   │   ├── dashboard/
│   │   │   │   └── overview/
│   │   │   │       └── route.ts          # GET: dados agregados
│   │   │   └── auth/
│   │   │       └── me/
│   │   │           └── route.ts          # GET: user + plano
│   │   │
│   │   ├── globals.css
│   │   └── layout.tsx
│   │
│   ├── components/
│   │   ├── ui/                           # shadcn/ui
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── MobileNav.tsx
│   │   │   └── AuthGuard.tsx
│   │   ├── dashboard/
│   │   │   ├── OverviewCards.tsx
│   │   │   ├── SubjectProgressBars.tsx
│   │   │   └── WeeklyChart.tsx
│   │   ├── courses/
│   │   │   ├── CourseCard.tsx
│   │   │   ├── ModuleAccordion.tsx
│   │   │   ├── LessonPlayer.tsx
│   │   │   └── ProgressTracker.tsx
│   │   ├── exams/
│   │   │   ├── ExamConfigurator.tsx
│   │   │   ├── QuestionCard.tsx
│   │   │   ├── OptionButton.tsx
│   │   │   ├── ExamTimer.tsx
│   │   │   └── ExamResults.tsx
│   │   ├── ai/
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   └── ConversationList.tsx
│   │   ├── essays/
│   │   │   ├── EssayEditor.tsx
│   │   │   ├── RubricCard.tsx
│   │   │   └── EssayFeedback.tsx
│   │   └── taf/
│   │       ├── TrainingPlanCard.tsx
│   │       ├── ExerciseLogForm.tsx
│   │       └── EvolutionChart.tsx
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                 # createBrowserClient (client-side)
│   │   │   ├── server.ts                 # createServerClient (server components)
│   │   │   ├── admin.ts                  # createClient com service_role (API routes)
│   │   │   └── middleware.ts             # Refresh de sessão no middleware
│   │   ├── gemini.ts                     # Client Google Gemini API
│   │   ├── ai-prompts.ts                 # System prompts por contexto/banca
│   │   ├── rate-limiter.ts               # Controle de tokens por plano
│   │   ├── utils.ts                      # Helpers gerais
│   │   └── constants.ts                  # URLs, limites, configs
│   │
│   ├── hooks/
│   │   ├── useUser.ts                    # Supabase Auth hook
│   │   ├── useSubscription.ts
│   │   ├── useCourseProgress.ts
│   │   ├── useExamSession.ts
│   │   ├── useAIChat.ts
│   │   └── useRealtimeStatus.ts          # Supabase Realtime hook
│   │
│   └── types/
│       ├── database.ts                   # Tipos gerados pelo Supabase CLI
│       ├── user.ts
│       ├── course.ts
│       ├── exam.ts
│       ├── essay.ts
│       ├── taf.ts
│       └── ai.ts
│
├── supabase/                             # Configuração local do Supabase
│   ├── config.toml                       # Config do projeto Supabase
│   ├── migrations/                       # Migrations SQL versionadas
│   │   ├── 001_create_users.sql
│   │   ├── 002_create_plans_and_courses.sql
│   │   ├── 003_create_questions.sql
│   │   ├── 004_create_exams.sql
│   │   ├── 005_create_essays.sql
│   │   ├── 006_create_taf.sql
│   │   ├── 007_create_ai_conversations.sql
│   │   ├── 008_create_user_stats.sql
│   │   ├── 009_create_rls_policies.sql
│   │   └── 010_create_triggers.sql
│   ├── functions/                        # Edge Functions
│   │   ├── stripe-webhook/   # legado no doc; implementação real: Next.js /api/webhooks/stripe
│   │   │   └── index.ts
│   │   ├── evaluate-essay/
│   │   │   └── index.ts
│   │   └── send-welcome-email/
│   │       └── index.ts
│   └── seed.sql                          # Dados iniciais (planos, cursos demo)
│
├── public/
│   └── images/
│
├── .env.local                            # NÃO commitar
├── middleware.ts                          # Supabase Auth refresh + proteção de rotas
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 8. Módulos Detalhados

### 8.1 IA Assistente — Fluxo com Supabase

```mermaid
sequenceDiagram
    participant Aluno
    participant Frontend
    participant NextAPI as Next.js API Route
    participant Supabase
    participant Gemini

    Aluno->>Frontend: Digita pergunta
    Frontend->>NextAPI: POST /api/ai/chat (SSE)
    NextAPI->>Supabase: Verifica user_stats.total_tokens_used
    
    alt Limite de tokens excedido
        NextAPI-->>Frontend: 429 Too Many Requests
    else OK
        NextAPI->>NextAPI: Monta system prompt + contexto do edital
        NextAPI->>Gemini: Envia prompt (streaming)
        Gemini-->>NextAPI: Stream de chunks
        NextAPI-->>Frontend: SSE chunks em tempo real
        NextAPI->>Supabase: UPDATE ai_conversations + user_stats
    end

    Note over Frontend: Supabase Realtime ouve mudanças em<br/>ai_conversations para sincronizar UI
```

**Rate Limiting por Plano:**

| Plano | Tokens/mês | Redações/mês |
|-------|------------|--------------|
| ESA (R\$ 47) | 500.000 | 8 |
| Combo (R\$ 67) | 1.000.000 | 16 |
| Acesso Total (R\$ 87) | 2.000.000 | 30 |

**System Prompts por Contexto:**
- `tira_duvidas`: "Você é um assistente de estudos especializado no edital da {banca}. Responda dúvidas com linguagem clara, use exemplos de provas anteriores."
- `geracao_prova`: "Gere questões no formato da banca {banca}, com 5 alternativas (A-E), dificuldade {level}, matéria {subject}."
- `correcao_redacao`: "Avalie a redação nos 5 critérios oficiais da banca {banca}: Tema, Norma Culta, Estrutura, Argumentação e Proposta. Nota de 0 a 2 cada."

### 8.2 Gerador de Provas

**Algoritmo:**
1. Aluno escolhe filtros (matéria, dificuldade, banca, ano, quantidade)
2. API Route faz query SQL com os filtros + `ORDER BY RANDOM() LIMIT n`
3. Exclui questões já respondidas pelo aluno (subquery em `exam_answers`)
4. Se banco insuficiente, complementa com questões geradas pela IA
5. Cria `exam_session` + `exam_questions`, retorna para o frontend
6. Frontend renderiza questão a questão com timer
7. Ao finalizar, calcula score e atualiza `user_stats` via trigger

### 8.3 Oficina de Redação

```mermaid
flowchart LR
    A["Aluno envia<br/>redação"] --> B["INSERT em essays<br/>(status: pending)"]
    B --> C["API Route chama<br/>Edge Function"]
    C --> D["Edge Function<br/>envia para Gemini"]
    D --> E["UPDATE essay<br/>(status: evaluated)"]
    E --> F["Supabase Realtime<br/>notifica frontend"]
    F --> G["Aluno vê a<br/>nota na hora"]
```

### 8.4 Centro TAF

| Fase | Semanas | Foco |
|------|---------|------|
| 1 — Adaptação | 01-04 | Base biomecânica, corrida intervalada |
| 2 — Volume | 05-08 | Repetições completas nos índices mínimos |
| 3 — Margem | 09-12 | Simulação acima dos índices oficiais |

Exercícios rastreados: barra fixa, flexão, abdominal, corrida 12 min.

### 8.5 Dashboard de Desempenho

| Métrica | Fonte | Como busca |
|---------|-------|-----------|
| Questões resolvidas | `user_stats` | SELECT direto (1 read) |
| Taxa de acertos | `user_stats` | `total_correct / total_questions_answered` |
| Horas de estudo | `user_stats` | `total_study_seconds / 3600` |
| Progresso por matéria | `user_stats.subjects_breakdown` | JSONB field (1 read) |
| Evolução semanal | `exam_answers` | `GROUP BY date_trunc('week', answered_at)` |

> [!TIP]
> O dashboard inteiro carrega com **2-3 queries** graças à tabela `user_stats` mantida por triggers.

---

## 9. Supabase Realtime — Onde Usamos

| Feature | Canal | O que ouve |
|---------|-------|-----------|
| Status da redação | `essays` (filtro: `user_id = mine`) | Mudança de `status: pending → evaluated` |
| Chat IA (sync) | `ai_conversations` | Novas mensagens adicionadas ao JSONB |
| Notificação de pagamento | `subscriptions` | Mudança de `status: trialing → active` |

```typescript
// Exemplo: ouvir status da redação em tempo real
const channel = supabase
  .channel('essay-status')
  .on('postgres_changes',
    { event: 'UPDATE', schema: 'public', table: 'essays', filter: `user_id=eq.${userId}` },
    (payload) => {
      if (payload.new.status === 'evaluated') {
        toast('Sua redação foi corrigida! Veja a nota.');
      }
    }
  )
  .subscribe();
```

---

## 10. Middleware de Autenticação (Next.js)

```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Rotas protegidas: redireciona para login se não autenticado
  if (!user && request.nextUrl.pathname.startsWith('/(dashboard)')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Já logado tentando acessar login: redireciona para dashboard
  if (user && request.nextUrl.pathname.startsWith('/login')) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/webhooks).*)'],
};
```

---

## 11. Segurança

| Camada | Implementação |
|--------|--------------|
| **Auth** | Supabase Auth (JWT httpOnly, refresh automático via middleware) |
| **Acesso por plano** | RLS policies no PostgreSQL (não depende do código) |
| **Admin** | `users.role = 'admin'` verificado por RLS |
| **Webhooks** | stripe.webhooks.constructEvent (raw body) |
| **API Key Gemini** | Nunca exposta — só roda no server (API Routes / Edge Functions) |
| **Rate limiting IA** | Contador em `user_stats.total_tokens_used`, resetado mensalmente |
| **XSS** | React escapa HTML + CSP headers no Next.js |
| **Injeção SQL** | Supabase Client usa queries parametrizadas |
| **Scraping** | Questões servidas uma por vez, protegidas por RLS |

---

## 12. Estimativa de Custos

### Custo com 0 alunos (desenvolvimento):

| Serviço | Custo |
|---------|-------|
| Supabase (Free tier) | **R\$ 0** |
| Vercel (Hobby) | **R\$ 0** |
| Gemini API (teste) | **R\$ 0** (free tier) |
| Resend (3k e-mails) | **R\$ 0** |
| **Total** | **R\$ 0/mês** |

### Custo com 100 alunos ativos:

| Serviço | Custo |
|---------|-------|
| Supabase (Pro — 8 GB db, 250 GB storage) | ~R\$ 130/mês |
| Vercel (Pro) | ~R\$ 100/mês |
| Gemini API (Flash 2.0) | ~R\$ 50-150/mês |
| Stripe (~3,99% + taxa fixa) | varia com o volume |
| Resend | R\$ 0 (free tier) |
| Domínio | ~R\$ 5/mês (R\$ 50/ano) |
| **Total** | **~R\$ 900-1.000/mês** |

### Receita com 100 alunos (média R\$ 60/aluno):

| | Valor |
|---|---|
| Receita bruta | R\$ 6.000/mês |
| Stripe (taxa) | proporcional ao faturamento |
| Infraestrutura | -R\$ 400 |
| **Lucro** | **~R\$ 5.000/mês** |

> [!NOTE]
> **Comparação com a stack anterior:** O custo total é similar (~R\$ 400 de infra), mas com Supabase você tem **R\$ 0 durante o desenvolvimento e primeiros alunos**. Só paga o Pro (R\$ 130/mês) quando precisar escalar além do free tier.

---

## 13. Roadmap de Desenvolvimento

### Fase 0 — Fundação *(Agora)*
- [x] Landing page (Projeto Site Base — Astro)
- [x] Página de login (design pronto)
- [ ] Criar repositório `bravura-app`
- [ ] Criar projeto no Supabase (dashboard.supabase.com)

### Fase 1 — MVP Core *(4-5 semanas)*
- [ ] Setup Next.js + Tailwind + shadcn/ui
- [ ] Configurar Supabase Client (browser + server + middleware)
- [ ] Migrations SQL: users, plans, courses, modules, lessons
- [ ] RLS policies de auth e acesso por plano
- [ ] Supabase Auth: login, cadastro, recuperação de senha
- [ ] Tela de cursos + player de aulas (vídeo/texto/PDF)
- [ ] Progresso do aluno por aula
- [ ] Dashboard básico com `user_stats`
- [ ] Seed dos cursos e aulas de demonstração

### Fase 2 — IA Assistente + Provas *(3-4 semanas)*
- [ ] Integração Google Gemini API (API Route com SSE)
- [ ] Chat com IA + system prompts por concurso
- [ ] Rate limiting por plano (`user_stats.total_tokens_used`)
- [ ] Migrations: questions, question_banks, exam_sessions, exam_answers
- [ ] Import de questões em lote (CSV → SQL)
- [ ] Gerador de simulados (filtros + timer + score)
- [ ] Explicação automática da IA após resposta

### Fase 3 — Redação + TAF *(2-3 semanas)*
- [ ] Migrations: essays, taf_logs
- [ ] Editor de redação na plataforma
- [ ] Edge Function: correção de redação com Gemini
- [ ] Supabase Realtime: notificação quando redação é corrigida
- [ ] Exibição da nota por critério (RubricCard)
- [ ] Planilhas de treino TAF (3 fases × 12 semanas)
- [ ] Registro de treino + gráficos de evolução

### Fase 4 — Billing + Go-Live *(2 semanas)*
- [ ] Stripe Checkout + webhook + Customer Portal (compra, cancelamento, falha de cobrança)
- [ ] Controle de acesso por plano ativo (RLS já está pronto)
- [ ] Trial de 7 dias + cancelamento automático (pg_cron)
- [ ] E-mails transacionais (Resend): boas-vindas, lembrete
- [ ] Deploy Next.js na Vercel
- [ ] Conectar domínio `app.bravuramilitar.com.br`
- [ ] Atualizar CTAs da landing page para apontar para o app real

### Fase 5 — Otimização *(contínuo)*
- [ ] Painel administrativo (CRUD de cursos, questões, alunos)
- [ ] Analytics avançado (tempo por questão, heatmap de erros)
- [ ] PWA (installable no celular)
- [ ] Gamificação (XP, ranking, badges)
- [ ] Push notifications (lembrete de estudo)

---

## 14. Variáveis de Ambiente

```env
# ===== SUPABASE =====
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx  # só no servidor, NUNCA no frontend

# ===== GOOGLE GEMINI (IA) =====
GEMINI_API_KEY=AIzaXXX

# ===== STRIPE (MENSALIDADE) =====
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx

# ===== EMAIL (RESEND) =====
RESEND_API_KEY=re_xxx

# ===== APP =====
NEXT_PUBLIC_APP_URL=https://app.bravuramilitar.com.br
NODE_ENV=production
```

> [!IMPORTANT]
> Note como simplificou: de **12 variáveis** na stack anterior para **8 variáveis**. Sem DATABASE_URL, sem REDIS_URL, sem R2 keys, sem Clerk keys.

---

## 15. Pipeline de Produção de Conteúdo (Sem Câmera / Sem Estúdio)

> [!TIP]
> Você não precisa gravar vídeos longos com câmera. O conteúdo é produzido de forma enxuta, modular e escalável usando IA e animações visuais.

### Matriz de Formatos por Disciplina

| Tipo de Conteúdo | Formato de Produção | Ferramentas | Custo Real |
| :--- | :--- | :--- | :--- |
| **Teoria / Conceitos** | Slides interativos + Áudio narrado por IA | Canva + ElevenLabs | ~R$ 25 (Paga 1 mês, gera os áudios e cancela) |
| **Resoluções de Exatas** | Animação matemática passo a passo + Áudio | Manim (Python, open source) + ElevenLabs | R$ 0 (Software gratuito) |
| **Regras e Macetes** | Cards visuais / Esquemas gráficos | Tailwind CSS / Canva | R$ 0 (Gratuito) |
| **Aulas Estratégicas** | Avatar ultra-realista explicando o edital | HeyGen (opcional) | R$ 0 a R$ 150 (opcional, só se quiser usar avatar) |
| **Armazenamento** | Mídia das aulas salva para sempre | Supabase Storage / Cloudflare | R$ 0 (Free tier) |
| **TOTAL DE PRODUÇÃO** | **Todo o curso gravado e arquivado para sempre** | — | **~R$ 25 a R$ 50 (UMA ÚNICA VEZ)** |

### Fluxo de Produção de 1 Aula (Tempo médio: 30 minutos)
1. **Roteiro Estruturado:** Geração do texto da aula com foco nos pontos que caem na banca.
2. **Narração Profissional:** ElevenLabs gera o áudio em português natural com 1 clique.
3. **Imagens/Slides:** Montagem dos esquemas visuais no Canva.
4. **Resolução de Exatas:** Renderização automática com Manim para contas e fórmulas.
5. **Publicação:** Upload do áudio e imagens direto no Supabase Storage / Cloudflare.

---

## 16. Metodologia Pedagógica (Ciclo dos 4 Passos Ativos)

Para evitar a "ilusão de aprendizado" comum em videoaulas passivas de 1 hora, a plataforma aplica o ciclo ativo:

```
┌────────────────────────────────────────────────────────┐
│ 1. TEORIA ESSENCIAL (10 a 15 min)                      │
│    Conceito direto ao ponto, sem enrolação.            │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│ 2. RESOLUÇÃO EXEMPLAR (3 a 5 min)                      │
│    Passo a passo de 1 questão clássica da banca.       │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│ 3. PRÁTICA ATIVA OBRIGATÓRIA                           │
│    O aluno DEVE responder 3 questões para avançar.     │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│ 4. FEEDBACK IMEDIATO & CADERNO DE ERROS                │
│    IA explica o erro na hora e registra no histórico.  │
└────────────────────────────────────────────────────────┘
```

---

## 17. Novas Ferramentas de Alto Impacto (Diferenciais de Mercado)

### 17.1 Caderno de Erros Inteligente
- Toda questão errada em simulados é enviada automaticamente para o *Caderno de Erros*.
- A IA agrupa falhas por assunto (ex: *"Você errou 3 questões de Geometria Espacial"*) e oferece o botão **"Gerar Simulado de Recuperação"**.

### 17.2 Flashcards com Repetição Espaçada (SRS / Modo Anki)
- Cartões rápidos de memorização para regras gramaticais, fórmulas e datas históricas.
- O aluno avalia a dificuldade (*Fácil, Médio, Difícil*) e o algoritmo agenda a revisão antes da curva do esquecimento.

### 17.3 Raio-X do Edital (Incidência Histórica)
- Gráfico interativo mostrando o peso percentual de cada assunto nas últimas 10 provas oficiais da banca (ex: ESA: 32% Geometria, 28% Funções).

### 17.4 Modo Pomodoro com Registro de Horas
- Cronômetro de estudo focado (25 min foco + 5 min pausa) que alimenta automaticamente o gráfico de horas líquidas no dashboard.

---

## 18. Sistema de Certificados de Conclusão (Cursos Livres)

### Base Legal
- Cursos preparatórios são amparados como **Cursos Livres** (Lei nº 9.394/1996 - LDB e Decreto nº 5.154/2004). Não exigem autorização prévia do MEC.

### Utilidade para o Aluno
1. **Horas Complementares:** Validação de horas extracurriculares em faculdades.
2. **Gamificação:** Reconhecimento de 100% de conclusão da trilha.
3. **Marketing Orgânico:** Alunos compartilham certificados no Instagram/LinkedIn com QR Code de autenticidade.

### Implementação Técnica
- Biblioteca `pdf-lib` em Node.js gerando o PDF dinamicamente com nome do aluno, carga horária, código hash único e QR Code para validação pública na rota `/validar/:hash`.

---

> [!TIP]
> **Status Atual:** Repositório criado e compilado em `C:\Users\josep\cursos projeto`. A arquitetura completa v3 está consolidada e pronta para o desenvolvimento dos módulos da Fase 1.

