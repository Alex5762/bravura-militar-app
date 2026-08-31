# 🏛️ BRAVURA MILITAR — Plano Diretor Executivo & Engenharia de Produto (v3.0)

> **Documento Oficial de Especificação Técnica, Negócio, Pedagogia e Roadmap de Engenharia**

---

## 📑 Sumário Executivo

O **Bravura Militar** é uma plataforma SaaS moderna de preparação para concursos públicos das **Forças Armadas (ESA, EsPCEx, EEAr)**, **Carreiras Policiais (PM, PC)** e **Corpo de Bombeiros Militar**.

O produto combina:
- **Trilhas Estruturadas por Edital:** Conteúdo microlearning direto ao ponto.
- **Inteligência Artificial 24/7:** Tira-dúvidas especializado nos editais e resolução de questões passo a passo com streaming SSE.
- **Oficina de Redação com IA:** Avaliação instantânea nos 5 critérios oficiais da banca examinadora (retorno em 10 segundos).
- **Gerador de Simulados & Caderno de Erros:** Provas adaptativas com cronômetro real e re-treino automático dos pontos fracos.
- **Flashcards com Repetição Espaçada (Modo Anki):** Memorização ativa de fórmulas e regras gramaticais.
- **Centro TAF 12 Semanas:** Planilhas de periodização física e gráficos de evolução.
- **Modelo de Assinatura Sem Fidelidade:** R$ 47 a R$ 87/mês (sem travar o limite do cartão do aluno).

---

## 01. Visão Geral & Modelo de Negócio

### Proposta de Valor
Diferente dos cursos tradicionais (que cobram R$ 1.500 a R$ 2.500 à vista com PDFs inchados de 150 páginas e correção de redação que demora 7 dias), a Bravura entrega:
1. **Velocidade:** Correção de redação e tira-dúvidas na hora com IA.
2. **Foco:** Conteúdo 100% aderente ao edital, sem enrolação teórica.
3. **Acessibilidade:** Mensalidade flexível sem fidelidade.
4. **Preparação Completa:** Teoria + Questões + Redação + Teste de Aptidão Física (TAF).

### Catálogo de Carreiras Cobertas

| Categoria | Concursos Foco | Matérias Principais |
| :--- | :--- | :--- |
| **Forças Armadas** | ESA, EsPCEx, EEAr | Matemática, Português/Gramática, Redação, História e Geografia do Brasil, Inglês, Física, Química |
| **Carreiras Policiais** | Soldado PM, CFO PM, Polícia Civil | Direito Constitucional/Penal/Administrativo, Português, Raciocínio Lógico, Informática |
| **Corpo de Bombeiros** | Soldado CBM, Oficial Bombeiro | Física, Química, Biologia, Matemática, Legislação Específica e TAF |

### Tabela de Planos e Mensalidades

| Plano | Preço Mensal | Escopo de Acesso | Recursos Inclusos |
| :--- | :--- | :--- | :--- |
| **Curso ESA** | **R$ 47,00/mês** | Trilha da ESA | 1 curso + IA (500k tokens) + 8 redações/mês + Simulados + TAF |
| **Combo Forças Armadas** | **R$ 67,00/mês** | ESA + EsPCEx + EEAr | 3 cursos + IA (1M tokens) + 16 redações/mês + Simulados + TAF |
| **Acesso Total Multicarreiras** | **R$ 87,00/mês** | Todo o catálogo | Cursos ilimitados + IA (2M tokens) + 30 redações/mês + Certificado Oficial |

---

## 02. Arquitetura de Software & Infraestrutura

A infraestrutura foi desenhada para ter **Custo Fixo R$ 0,00/mês** no lançamento, eliminando servidores dedicados, containers Docker e manutenção de bancos complexos:

```mermaid
graph TB
    subgraph VERCEL["☁️ Vercel (Frontend & Edge APIs)"]
        NEXT["Next.js 14 App Router"]
        API_ROUTES["API Routes Seguras<br/>(/api/ai/chat, /api/webhooks/stripe)"]
        SSR["Server Components<br/>(Cursos, Dashboard, SSR)"]
    end

    subgraph SUPA["🟢 Supabase (Backend Unificado)"]
        AUTH["Supabase Auth (JWT Cookies)"]
        DB["PostgreSQL 15 Relacional"]
        RLS["Row Level Security (Acesso por Plano)"]
        REALTIME["Supabase Realtime (WebSockets)"]
        STORAGE["Supabase Storage (PDFs & Mídia)"]
        DBFUNC["Database Triggers (user_stats)"]
    end

    subgraph EXT["🔌 Provedores Externos"]
        GEMINI["Google Gemini Flash 2.0 (IA)"]
        STRIPE["Stripe Billing (Mensalidades)"]
        RESEND["Resend (E-mails Transacionais)"]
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
```

### Justificativas Técnicas:
- **Next.js 14 (App Router):** Server Components para carregamento ultrarrápido; Client Components isolados apenas em interações (player, provas, chat).
- **Supabase (PostgreSQL + RLS):** O controle de acesso por plano ocorre direto no banco de dados através de políticas RLS, tornando impossível o vazamento de aulas ou dados entre alunos.
- **Google Gemini Flash 2.0:** Respostas rápidas via streaming SSE com custo de frações de centavos por interação.
- **Stripe:** Gestão automatizada de recorrência, faturamento, troca de cartão e portal do cliente.

---

## 03. Schema do Banco de Dados PostgreSQL (14 Tabelas)

### Estrutura Relacional:
- `users`: ID sincronizado com `auth.users`, nome, e-mail, telefone, avatar, `role` (student/admin).
- `plans`: Planos disponíveis (ESA, Combo, Acesso Total), `price_cents`, `stripe_price_id`.
- `plan_courses`: Relação N:N entre planos e cursos liberados.
- `subscriptions`: Assinatura ativa do aluno, `status` (active, cancelled, past_due), períodos de vigência.
- `courses`, `modules`, `lessons`: Hierarquia curricular por edital com suporte a vídeo, áudio, PDF e texto.
- `user_progress`: Rastreamento de conclusão de aula e segundos consumidos.
- `question_banks`, `questions`: Banco de questões catalogadas por matéria, assunto, banca, ano e gabarito comentado.
- `exam_sessions`, `exam_answers`: Sessões de simulados cronometrados e respostas do aluno.
- `essays`: Redações enviadas, espelho das 5 competências avaliadas e nota final.
- `taf_logs`: Registros diários de repetições de barra, flexão, abdominal e corrida.
- `ai_conversations`: Histórico de mensagens do tira-dúvidas e consumo de tokens.
- `user_stats`: Tabela de resumo com dados agregados (questões respondidas, taxa de acerto, horas de estudo, tokens) atualizada automaticamente por **Triggers PostgreSQL**.

---

## 04. As Ferramentas do Aluno & IA

1. **IA Assistente 24/7 (Streaming SSE):**
   - Respostas instantâneas caractere por caractere.
   - Treinada nas bibliografias militares (Gelson Iezzi, Cegalla, Boris Fausto).
   - Controle rígido de rate limiting mensal de tokens.

2. **Oficina de Redação com IA:**
   - Folha digital pautada com contador de 20 a 30 linhas.
   - Avaliação nas 5 competências da banca (0 a 2 pts por critério):
     1. Adequação ao Tema e Gênero Textual.
     2. Domínio da Norma Culta da Língua.
     3. Estruturação dos Parágrafos e Coesão.
     4. Seleção e Defesa de Argumentos.
     5. Proposta de Conclusão / Solução.
   - Devolutiva completa com pontos fortes e fracos em 10 segundos.

3. **Gerador de Provas & Simulados:**
   - Filtros dinâmicos por banca (ESA, EsPCEx, FGV, Vunesp), matéria, ano e quantidade de questões.
   - Cronômetro regressivo com persistência em `localStorage` (proteção contra recarregamento de página).
   - Gabarito comentado alternativa por alternativa.

4. **Caderno de Erros Inteligente:**
   - Agrupamento automático de questões erradas por disciplina.
   - Botão **"Gerar Simulado de Recuperação"** para retreino direcionado.

5. **Flashcards com Repetição Espaçada (Modo Anki):**
   - Baralhos rápidos de memorização para regras, fórmulas e macetes.
   - Algoritmo que agenda a próxima revisão de acordo com a dificuldade selecionada (Fácil, Médio, Difícil).

6. **Centro TAF 12 Semanas:**
   - Periodização em 3 fases: Fase 1 (Adaptação), Fase 2 (Volume), Fase 3 (Margem de Segurança).
   - Registro de repetições e curva gráfica comparada à linha de corte do concurso.

7. **Raio-X Estatístico do Edital & Pomodoro:**
   - Gráfico de incidência histórica dos temas que mais caem nas provas.
   - Timer Pomodoro (25/5 min) que soma horas líquidas de estudo no ranking do aluno.

---

## 05. Pipeline de Produção Enxuta & Pedagogia Ativa

### Ciclo Pedagógico dos 4 Passos Ativos (Retenção de 80%):
```
┌────────────────────────────────────────────────────────┐
│ 1. TEORIA ESSENCIAL (10 a 15 min)                      │
│    Microlearning objetivo sem rodeios teóricos.        │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│ 2. RESOLUÇÃO EXEMPLAR (3 a 5 min)                      │
│    Demonstração prática de 1 questão clássica da banca.│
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

### Produção de Aulas Sem Câmera e Sem Estúdio:
- **Narração do Conteúdo:** ElevenLabs (Áudio com voz natural em PT-BR).
- **Animações de Exatas:** Manim (Python open-source) para desenhar cálculos e gráficos matemáticos automaticamente.
- **Slides e Esquemas Visuais:** Canva Pro / Tailwind CSS.
- **Custo Único de Produção:** **~R$ 25 a R$ 50 uma única vez** (assina 1 mês de ElevenLabs, gera todos os áudios do curso, salva no Storage e cancela).

---

## 06. Roadmap de Execução em 6 Blocos Estritos

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   BLOCO 1    │ ──> │   BLOCO 2    │ ──> │   BLOCO 3    │
│ Auth & Shell │     │Cursos & Player│     │Simulados & Erros│
└──────────────┘     └──────────────┘     └──────────────┘
       │                                         │
       ▼                                         ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   BLOCO 4    │ ──> │   BLOCO 5    │ ──> │   BLOCO 6    │
│ Redação & IA │     │ TAF & Foco   │     │ Billing & Cert │
└──────────────┘     └──────────────┘     └──────────────┘
```

- **🟢 BLOCO 1 — Fundação Visual & Autenticação:**
  - Login, Cadastro, Recuperação de Senha, Shell com Sidebar retrátil, Topbar e Bottom Navigation Mobile, Middleware Supabase Auth e Modal de Onboarding.
- **🟢 BLOCO 2 — Hub Principal, Cursos & Player:**
  - Dashboard do Aluno com `user_stats`, Catálogo de Cursos do plano, Trilha em Accordion e Player de Aulas com botão otimista de conclusão.
- **🟢 BLOCO 3 — Simulados, Caderno de Erros & Flashcards:**
  - Configurador de Provas, Interface de Simulado com Timer e Atalhos de Teclado, Gabarito Comentado, Caderno de Erros Automático e Decks Flashcards SRS.
- **🟢 BLOCO 4 — Oficina de Redação & IA Assistente:**
  - Chat IA com streaming SSE e limite de tokens, Folha de Redação Digital e Motor de Correção nas 5 Competências em 10 segundos.
- **🟢 BLOCO 5 — Centro TAF, Pomodoro & Raio-X:**
  - Planilha TAF 12 Semanas com gráficos de evolução, Widget Pomodoro somando horas no dashboard e Gráficos do Raio-X do Edital.
- **🟢 BLOCO 6 — Assinaturas Stripe, Webhooks & Certificados:**
  - Checkout Stripe dos planos, Webhooks idempotentes de ativação/cancelamento, Gerador de Certificado em PDF com QR Code e página `/validar/:hash`.

---

## 07. Projeção Financeira e Margem Líquida

| Cenário de Alunos | Receita Bruta / Mês | Custos de Operação (Stripe + IA + Infra) | Lucro Líquido / Mês | Margem Líquida |
| :--- | :--- | :--- | :--- | :--- |
| **0 Alunos (Desenvolvimento)** | R$ 0,00 | R$ 0,00 (Free Tiers) | **R$ 0,00** | 100% |
| **25 Alunos (Lançamento)** | R$ 1.500,00 | ~R$ 75,00 (Stripe + IA) | **R$ 1.425,00** | **95.0%** |
| **100 Alunos (Escala Inicial)** | R$ 6.000,00 | ~R$ 380,00 (Stripe + IA + Supabase Pro) | **R$ 5.620,00** | **93.6%** |
| **300 Alunos (Consolidação)** | R$ 18.000,00 | ~R$ 1.100,00 (Stripe + IA + Infra Pro) | **R$ 16.900,00** | **93.8%** |

---

## 08. Certificados de Conclusão (Cursos Livres)

- **Legislação:** Amparo pela Lei nº 9.394/1996 (LDB) e Decreto nº 5.154/2004 (Cursos Livres sem necessidade de autorização prévia do MEC).
- **Geração:** Geração instantânea em PDF via `pdf-lib` no servidor com nome do aluno, carga horária, código hash SHA-256 e QR Code.
- **Validação Pública:** Rota pública `app.bravuramilitar.com.br/validar/[hash]` para verificação instantânea por terceiros e faculdades.
