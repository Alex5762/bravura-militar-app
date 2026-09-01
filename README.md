# 🪖 Bravura Militar

> Plataforma SaaS de preparação inteligente para concursos militares e de segurança pública.

## 🎯 Visão do produto

O **Bravura Militar** combina preparação acadêmica, prática, acompanhamento de desempenho e inteligência artificial em uma única plataforma.

A proposta é oferecer uma preparação mais objetiva e contínua, organizada por edital, com:

- 📚 Trilhas de estudo e microlearning;
- 📝 Banco de questões e simulados;
- ❌ Caderno de erros inteligente;
- 🧠 Flashcards com repetição espaçada;
- 🤖 Assistente de IA para tira-dúvidas e resolução de questões;
- ✍️ Oficina de Redação com correção por IA;
- 🏃 Centro TAF com acompanhamento de evolução;
- ⏱️ Pomodoro e métricas de estudo;
- 📊 Raio-X do edital e desempenho;
- 💳 Assinatura mensal;
- 🏆 Certificados com validação por QR Code.

---

## 🧪 Momento atual

O projeto está em **fase de construção e validação inicial**.

A primeira landing page foi criada utilizando a base de sites profissionais desenvolvida no projeto **Sites Base Profissionais**. Ela ainda será refinada posteriormente; neste momento, seu principal objetivo foi testar a proposta e apresentar o conceito a pessoas do público-alvo.

A apresentação inicial para militares gerou **interesse real na proposta**, servindo como primeiro sinal de validação do problema e do posicionamento do produto. Essa validação ainda não representa validação comercial definitiva, mas orienta a próxima etapa: construir um MVP funcional e colocá-lo diante de usuários reais.

---

## 🏗️ Stack e arquitetura

### Aplicação

- Next.js 14 — App Router
- React 18
- TypeScript
- Tailwind CSS
- Lucide React

### Backend e dados

- Supabase Auth
- PostgreSQL
- Row Level Security (RLS)
- Supabase Storage
- Supabase Realtime
- Database Triggers

### Serviços externos

- Google Gemini — IA
- Stripe — assinaturas
- Resend — e-mails transacionais
- Vercel — aplicação e APIs/Edge

A arquitetura completa está documentada em [`ARCHITECTURE.md`](./ARCHITECTURE.md).

O plano diretor executivo e o roadmap detalhado estão em [`PLANO_EXECUTIVO_BRAVURA_MILITAR.md`](./PLANO_EXECUTIVO_BRAVURA_MILITAR.md).

---

## 🗄️ Fundação já implementada

A base técnica inicial já está no repositório:

- Projeto Next.js configurado;
- TypeScript e Tailwind configurados;
- Clientes Supabase para ambiente client e server;
- `.env.example` com as integrações previstas;
- Migration inicial do PostgreSQL;
- RLS inicial;
- Estrutura de usuários, planos, cursos, relação plano/curso, assinaturas e estatísticas;
- Seed inicial com cursos e planos comerciais;
- Primeira interface/landing experimental.

### Estado importante

A documentação descreve o produto completo, mas **nem todas as funcionalidades previstas já estão implementadas**. O avanço do projeto será acompanhado por blocos de implementação e cada bloco deverá ser considerado concluído somente após implementação, testes e revisão.

---

# 🧱 Roadmap de implementação

O desenvolvimento é dividido em **6 blocos estritos**, que formam a sequência oficial de construção do produto.

```text
┌──────────────────┐     ┌──────────────────┐     ┌─────────────────────┐
│     BLOCO 1      │ ──> │     BLOCO 2      │ ──> │       BLOCO 3       │
│ Auth & Shell     │     │ Cursos & Player  │     │ Simulados & Erros   │
└──────────────────┘     └──────────────────┘     └─────────────────────┘
          │                                                │
          ▼                                                ▼
┌──────────────────┐     ┌──────────────────┐     ┌─────────────────────┐
│     BLOCO 4      │ ──> │     BLOCO 5      │ ──> │       BLOCO 6       │
│ Redação & IA     │     │ TAF & Foco       │     │ Billing & Certif.   │
└──────────────────┘     └──────────────────┘     └─────────────────────┘
```

## 🔐 Bloco 1 — Fundação Visual & Autenticação

**Objetivo:** criar a base do ambiente do aluno.

Inclui:

- Login;
- Cadastro;
- Recuperação de senha;
- Shell da aplicação;
- Sidebar retrátil;
- Topbar;
- Navegação mobile;
- Middleware de autenticação Supabase;
- Onboarding inicial.

**Status:** 🟢 Validado

---

## 📚 Bloco 2 — Hub Principal, Cursos & Player

**Objetivo:** transformar a fundação em uma plataforma de estudo funcional.

Inclui:

- Dashboard do aluno;
- Integração com `user_stats`;
- Catálogo de cursos conforme plano;
- Trilhas e módulos;
- Player de aulas;
- Conclusão otimista de aulas;
- Rastreamento de progresso.

**Status:** 🟢 Validado

---

## 🎯 Bloco 3 — Simulados, Caderno de Erros & Flashcards

**Objetivo:** criar o principal ciclo de prática e recuperação do aluno.

Inclui:

- Banco de questões;
- Configurador de provas;
- Simulados cronometrados;
- Persistência do cronômetro;
- Atalhos de teclado;
- Gabarito comentado;
- Histórico de respostas;
- Caderno de erros automático;
- Simulados de recuperação;
- Flashcards;
- Repetição espaçada (SRS).

**Status:** 🟡 Implementado (aguardando validação formal)

---

## 🤖 Bloco 4 — Oficina de Redação & IA Assistente

**Objetivo:** introduzir a camada de inteligência do Bravura.

Inclui:

- Chat de IA;
- Streaming de respostas;
- Controle de consumo/rate limit;
- Histórico de conversas;
- Folha digital de redação;
- Contador de linhas;
- Correção por competências;
- Feedback de pontos fortes e fracos;
- Histórico de redações.

**Status:** ⬜ A implementar

---

## 🏃 Bloco 5 — Centro TAF, Pomodoro & Raio-X

**Objetivo:** ampliar o acompanhamento para desempenho físico e produtividade.

Inclui:

- Centro TAF;
- Plano de 12 semanas;
- Registro de exercícios;
- Evolução física;
- Comparação com linha de corte;
- Pomodoro;
- Registro de horas líquidas;
- Raio-X estatístico do edital;
- Visualização dos temas mais relevantes.

**Status:** ⬜ A implementar

---

## 💳 Bloco 6 — Assinaturas Stripe, Webhooks & Certificados

**Objetivo:** fechar o ciclo comercial e de certificação.

Inclui:

- Checkout Stripe;
- Assinaturas recorrentes;
- Webhooks idempotentes;
- Ativação e cancelamento de acesso;
- Portal do cliente;
- Certificados em PDF;
- QR Code;
- Página pública de validação.

**Status:** ⬜ A implementar

---

# 📊 Regra de status do projeto

Para evitar confundir planejamento com implementação, o Bravura utiliza três estados:

- 📝 **Planejado** — definido na documentação/roadmap, mas ainda não implementado;
- 🟡 **Implementado** — existe no código, mas ainda precisa passar pela validação completa;
- 🟢 **Validado** — implementado, testado e revisado contra produto, arquitetura, segurança e UX.

**Uma funcionalidade só deve ser considerada concluída quando estiver validada.**

---

# 🧭 Princípios de desenvolvimento

1. **Produto antes de código:** toda implementação deve atender a uma necessidade real do candidato.
2. **Blocos em ordem:** evitar implementar funcionalidades de blocos futuros antes da hora sem uma justificativa clara.
3. **Arquitetura como referência:** mudanças estruturais devem ser justificadas e documentadas.
4. **Segurança desde o início:** Auth, RLS, permissões e isolamento dos dados são parte da implementação, não uma etapa posterior.
5. **Mobile-first:** o aluno deve conseguir estudar e acompanhar seu desempenho principalmente pelo celular.
6. **Simplicidade:** evitar dependências, abstrações e infraestrutura desnecessárias.
7. **Validação contínua:** cada bloco será revisado após sua implementação antes do avanço para o próximo.
8. **IA como ferramenta pedagógica:** a IA deve melhorar a preparação do aluno, e não existir apenas como um chatbot genérico.

---

# 💰 Modelo comercial inicial

| Plano | Mensalidade | Escopo |
|---|---:|---|
| **Curso ESA** | R$ 47/mês | Trilha ESA + recursos principais |
| **Combo Forças Armadas** | R$ 67/mês | ESA + EsPCEx + EEAr |
| **Acesso Total Multicarreiras** | R$ 87/mês | Catálogo completo |

Os valores e escopos permanecem sujeitos à validação comercial antes do lançamento.

---

# 📁 Documentação principal

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — arquitetura técnica completa;
- [`PLANO_EXECUTIVO_BRAVURA_MILITAR.md`](./PLANO_EXECUTIVO_BRAVURA_MILITAR.md) — plano diretor, produto, pedagogia e roadmap;
- [`PLANO_EXECUTIVO_BRAVURA_MILITAR.pdf`](./PLANO_EXECUTIVO_BRAVURA_MILITAR.pdf) — versão PDF do plano executivo;
- [`docs/AGENT_SKILLS.md`](./docs/AGENT_SKILLS.md) — inventário de Agent Skills homologadas;
- [`docs/GOVERNANCA.md`](./docs/GOVERNANCA.md) — governança e regras de execução.

---

## 🚧 Status geral

**Fase:** Bloco 1 e Bloco 2 Validados 🟢 → Bloco 3 Implementado 🟡 (Simulados, Caderno de Erros & Flashcards)

**Próximo marco:** Validação formal do Bloco 3 e início do Bloco 4 (Oficina de Redação & IA Assistente)

> O README deve acompanhar o estado real do projeto. Ao concluir e validar cada bloco, este documento deve ser atualizado com o status correspondente e os principais marcos alcançados.
