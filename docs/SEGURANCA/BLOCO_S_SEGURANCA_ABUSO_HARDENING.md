# 🛡️ BRAVURA MILITAR — BLOCO S
# Segurança, Abuso e Hardening

> **Status:** 🟡 EM EXECUÇÃO — FASE PRÉ-PILOTO  
> **Natureza:** Transversal (acompanha todos os blocos funcionais do projeto)  
> **Última Atualização:** 04/09/2026  

---

## 1. Objetivo e Escopo

O **Bloco S** é o bloco transversal de segurança, autorização, proteção contra abusos e hardening do **Bravura Militar**.

Ele **NÃO substitui** os blocos funcionais (Blocos 1 a 6) nem altera a numeração do roadmap. Sua função é acompanhar o desenvolvimento do produto e garantir que nenhum risco crítico (P0) chegue à fase de piloto com alunos reais sem identificação, mitigação e validação técnica formal.

O Bloco S concentra e governa:

* **Autenticação e Sessão:** ciclo de vida de credenciais, cookies e proteção contra enumeração/força bruta;
* **Autorização e RLS:** isolamento estrito entre alunos (multitenancy lógico) e proteção de conteúdo premium;
* **Funções Privilegiadas (RPCs & SECURITY DEFINER):** controle de privilégios e prevenção de spoofing;
* **Rate Limiting e Abuso:** limitação de frequência em janelas curtas e mitigação de bots/DDoS em APIs críticas;
* **Proteção de Recursos (Resource Consumption):** limites de payload, concorrência e contenção de custos de infraestrutura e IA;
* **Validação de Entradas:** checagem rigorosa de tipos, tamanhos e formatos em todos os endpoints;
* **Segurança de IA:** isolamento de chaves, quotas mensais, proteção contra prompt injection e consumo excessivo;
* **Gestão de Segredos:** auditoria contínua de variáveis de ambiente, chaves de API e privilégios administrativos;
* **HTTP & Browser Hardening:** cabeçalhos de segurança (CSP, HSTS, frame-ancestors, CORS) e isolamento web;
* **Dependências & Supply Chain:** controle de vulnerabilidades em pacotes e estabilidade do lockfile;
* **Logging & Observabilidade:** auditoria de segurança sem vazamento de dados pessoais (PII) ou credenciais;
* **Gates Pré-Piloto:** critérios inegociáveis para liberação do sistema para alunos reais.

---

## 2. Princípio de Pesquisa Técnica Obrigatória

Toda decisão arquitetural ou de segurança relevante no Bravura Militar deve ser precedida por pesquisa fundamentada em três fontes, quando aplicável:

1. **Documentação Oficial da Tecnologia:** orientações e checklists canônicos (Supabase, Next.js, PostgreSQL, Google AI Studio/Gemini, Vercel);
2. **Padrões Reconhecidos de Mercado:** guias internacionais e baselines normativos (OWASP ASVS, OWASP Top 10, OWASP API Top 10);
3. **Implementações Reais no GitHub:** análise de repositórios e padrões testados em produção no ecossistema open-source.

Para toda decisão técnica significativa, o registro de governança deve declarar:

```text
REFERÊNCIA
→ O que a fonte oficial/padrão recomenda.

CONTEXTO BRAVURA
→ Qual problema concreto do nosso produto está sendo endereçado.

DECISÃO
→ Adotado / Adaptado / Rejeitado.

MOTIVO
→ Racional técnico e justificativa da escolha.

CUSTO
→ Complexidade, dependência, latência ou esforço operacional introduzido.
```

> **Regra:** Não adicionar dependências de terceiros ou arquiteturas hiperdimensionadas apenas por conveniência ou benchmark isolado. A solução mais simples, segura e nativa deve ser a preferência.

---

## 3. Baselines Externos Homologados

O Bloco S adota os seguintes referenciais técnicos de mercado como guias de requisitos e checklists:

### 3.1. OWASP ASVS 5.0.0 (Application Security Verification Standard)
* **Baseline Inicial:** **ASVS 5.0 Level 1 (L1)** como alvo de conformidade técnica para o pré-piloto.
* **Nota de Transparência:** O projeto utiliza o ASVS como framework de auditoria e checklist; não há declaração formal de certificação. Controles de **Level 2 (L2)** são antecipados quando o modelo de ameaça do Bravura exigir (ex.: isolamento estrito de dados educacionais e RPCs privilegiadas).
* **Focos Imediatos:** V2 (Autenticação), V3 (Gerenciamento de Sessão), V4 (Controle de Acesso / RLS), V5 (Validação e Sanitização de Entrada), V7 (Tratamento de Erros e Logging), V14 (Configuração).

### 3.2. OWASP API Security Top 10 — 2023
Atenção prioritária às principais vulnerabilidades de APIs modernas:
* **API1:2023 — Broken Object Level Authorization (BOLA):** Garantir que usuários só acessem seus próprios registros (`auth.uid() = user_id`).
* **API2:2023 — Broken Authentication:** Tratamento correto de tokens, cookies HTTPOnly e expiração de sessão.
* **API4:2023 — Unrestricted Resource Consumption:** Proteção contra esgotamento de recursos e custos excessivos em APIs de IA e geração.
* **API5:2023 — Broken Function Level Authorization (BFLA):** Bloqueio de chamadas administrativas ou de outros alunos em RPCs PostgreSQL.
* **API8:2023 — Security Misconfiguration:** Configurações restritivas de CORS, CSP, RLS e roles do banco.
* **API10:2023 — Unsafe Consumption of APIs:** Tratamento seguro de falhas, timeouts e integridade nas chamadas a provedores de IA (Gemini).

### 3.3. Supabase Security Guides
* [Supabase Production Checklist](https://supabase.com/docs/guides/platform/going-into-prod);
* [Row Level Security (RLS) & Policies](https://supabase.com/docs/guides/database/postgres/row-level-security);
* [Hardening Security Definer Functions](https://supabase.com/docs/guides/database/postgres/security-definer);
* [Supabase Auth Rate Limits & Bot Protection (Turnstile/hCaptcha)](https://supabase.com/docs/guides/auth/auth-captcha);
* [Supabase Database Linter & Security Advisors](https://supabase.com/docs/guides/database/database-linter).

### 3.4. Next.js & Vercel Hardening
* [Next.js Security Best Practices & Production Checklist](https://nextjs.org/docs/app/building-your-application/deploying/production-checklist);
* Content Security Policy (CSP) & Strict Security Headers via Middleware/NextConfig;
* Vercel Firewall / WAF e proteções de edge.

### 3.5. Referências Open-Source no GitHub
* `OWASP/ASVS` e `OWASP/API-Security`;
* `upstash/ratelimit-js` e `arcjet/arcjet-js` *(utilizados estritamente como referências conceituais de algoritmos de sliding window e token bucket; nenhuma dependência externa foi adicionada)*.

---

## 4. Diferenciação Conceitual: Quota vs Rate Limit vs Payload vs Concurrency

Para evitar falsas sensações de segurança, o Bravura Militar estabelece contratos explícitos e independentes para cada camada de proteção:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. QUOTA MENSAL / CONTRATUAL                                                │
│    Volume total permitido em janela longa (ex.: 500k tokens/mês, 8 red/mês) │
│    Objetivo: Governança contratual, alinhamento ao plano e controle de custo│
├─────────────────────────────────────────────────────────────────────────────┤
│ 2. RATE LIMIT (TEMPORAL)                                                    │
│    Frequência máxima permitida em janela curta (ex.: 10 requisições/minuto) │
│    Objetivo: Prevenção contra abusos, spam, DoS e scraping                  │
├─────────────────────────────────────────────────────────────────────────────┤
│ 3. PAYLOAD LIMIT                                                            │
│    Tamanho máximo de corpo por requisição (ex.: máx 4.000 caracteres no chat)│
│    Objetivo: Proteção de memória, custos de prompt e contenção de buffer    │
├─────────────────────────────────────────────────────────────────────────────┤
│ 4. CONCURRENCY LIMIT                                                        │
│    Número máximo de operações pesadas simultâneas por usuário (ex.: 1 stream│
│    ativo de IA por vez)                                                     │
│    Objetivo: Estabilidade do servidor e prevenção de race conditions        │
└─────────────────────────────────────────────────────────────────────────────┘
```

> **Regra Fundamental:** Ter controle de quota **NÃO** protege contra rajadas de tráfego (DDoS/Spam), assim como ter rate limit **NÃO** impede estouro de cota mensal. As camadas devem coexistir.

---

## 5. Matriz de Controles do Bloco S

### Estados de Validação:
* ⬜ **PLANEJADO:** Requisito catalogado, aguardando implementação/auditoria.
* 🟡 **EM EXECUÇÃO / PARCIAL:** Implementado no código ou banco, mas pendente de auditoria ou testes formais.
* 🟢 **VALIDADO:** Testado e aprovado com evidências técnicas reproduzíveis.
* 🔴 **BLOQUEADO / FALHANDO:** Vulnerabilidade identificada exigindo correção imediata.

---

### S0 — Governança, Inventário e Superfície de Ataque
* **Status:** 🟡 EM EXECUÇÃO
* **Itens de Controle:**
  * [x] 🟢 Formalização do Bloco S e baseline de conformidade (`docs/SEGURANCA/BLOCO_S_SEGURANCA_ABUSO_HARDENING.md`);
  * [ ] 🟡 Inventário completo de endpoints de API Next.js e métodos aceitos;
  * [ ] 🟡 Inventário de tabelas públicas e status de RLS (29 tabelas mapeadas);
  * [ ] 🟡 Inventário de funções `SECURITY DEFINER` e triggers;
  * [ ] 🟡 Inventário de segredos e variáveis de ambiente (`.env*`);
  * [ ] ⬜ Mapa de superfícies públicas e rotas autenticadas.

---

### S1 — Autenticação e Gestão de Sessão
* **Status:** 🟡 NÃO AUDITADO COMPLETAMENTE
* **Itens de Controle:**
  * [ ] 🟡 Fluxo de login, cadastro, logout e recuperação de senha via Supabase Auth;
  * [ ] 🟡 Manipulação segura de cookies de sessão via `@supabase/ssr` (`getAll`, `setAll`);
  * [ ] ⬜ Auditoria de rate limits nativos do Supabase Auth no painel de produção;
  * [ ] ⬜ Avaliação de proteção contra bots (Cloudflare Turnstile / hCaptcha no cadastro e login);
  * [ ] ⬜ Prevenção de enumeração de usuários em telas públicas e mensagens de erro padronizadas;
  * [ ] ⬜ Validação de redirecionamentos seguros pós-login (proteção contra Open Redirect).

---

### S2 — Autorização, RLS e Isolamento de Usuário
* **Status:** 🟡 EM EXECUÇÃO
* **Itens Concluídos (P0-01, P0-03A):**
  * [x] 🟢 `public.plan_courses` com RLS habilitado (`ALTER TABLE public.plan_courses ENABLE ROW LEVEL SECURITY`);
  * [x] 🟢 Privilégios amplos de escrita e leitura de `anon` revogados em `plan_courses`;
  * [x] 🟢 Separação explícita entre policy de free preview (`lessons_free_preview`) e policy de aulas pagas (`lessons_by_active_plan`);
  * [x] 🟢 Usuários autenticados mantêm leitura legítima de `plan_courses` para verificação de matrícula/plano;
  * [x] 🟢 Autoridade de provas e métricas: `exam_sessions`, `exam_answers` e `user_stats` protegidos contra adulteração de clientes via RLS (Migration 017 no Supabase live).
* **Itens Implementados Localmente / Validados no Banco (P0-03B):**
  * [ ] 🟡 Autoridade de redação e IA: escrita de notas/feedback em `essays` e mensagens de assistente/tokens em `ai_messages` restrita a `service_role` (Migration 018 no live + admin client local server-side); tabela `ai_conversations` auditada com RLS/ownership por `user_id` mantida sem alterações. Homologação final pendente de deploy e smoke test em produção.
* **Itens Pendentes:**
  * [ ] 🟡 Auditoria complementar das policies RLS restantes (`study_sessions`, `taf_results`);
  * [ ] ⬜ Bateria de testes automatizados cross-user (Usuário A tentando acessar/modificar dados do Usuário B).

---

### S3 — RPCs e Funções Privilegiadas (SECURITY DEFINER)
* **Status:** 🟡 EM EXECUÇÃO
* **Itens Concluídos (P0-01, P0-02):**
  * [x] 🟢 `public.recalculate_skill_mastery` fechada contra execução pública (`REVOKE ... FROM PUBLIC, anon, authenticated`);
  * [x] 🟢 `public.record_flashcard_learning_evidence` valida estritamente `auth.uid() = p_user_id` e bloqueia spoofing cross-user com erro 42501;
  * [x] 🟢 `public.record_question_learning_evidence` fechada para chamadas de clientes (`REVOKE ... FROM PUBLIC, anon, authenticated, service_role`);
  * [x] 🟢 Hardening e classificação das funções e triggers `SECURITY DEFINER` restantes com `SET search_path = pg_catalog, public, pg_temp` e revogação de privilégios públicos (Migration 016 no Supabase live: `handle_exam_answer_trigger`, `handle_new_user`, `handle_user_progress_update`, e RPCs de prova mantidas com execução autorizada).
* **Itens de Acompanhamento:**
  * [ ] 🟡 Monitoramento de integridade e logs de execução das RPCs em produção.

---

### S4 — Rate Limiting e Proteção Contra Abuso
* **Status:** ⬜ NÃO IMPLEMENTADO
* **Itens de Controle:**
  * [ ] ⬜ Auditoria e configuração de rate limits nativos do Supabase Auth no painel;
  * [ ] ⬜ Definição de estratégia de rate limiting em rotas de alto custo:
    * `/api/ai/chat` (Tutor Socrático);
    * `/api/essays/evaluate` (Oficina de Redação);
    * `/api/flashcards/review` (Revisões SRS);
    * RPCs de submissão de provas e questões;
  * [ ] ⬜ Seleção arquitetural da ferramenta de rate limit baseada em critérios objetivos (simplicidade, custo, compatibilidade serverless, latência, persistência distribuída e risco de vendor lock-in).

---

### S5 — Consumo de Recursos (Resource Consumption / OWASP API4)
* **Status:** ⬜ PLANEJADO
* **Itens de Controle:**
  * [ ] ⬜ Limite rígido no tamanho do texto de mensagens do usuário no chat IA (ex.: máx 4.000 caracteres);
  * [ ] ⬜ Limite rígido no tamanho do texto e contagem de linhas em redações enviadas;
  * [ ] ⬜ Paginação e limites máximos (`LIMIT`) em todas as consultas a coleções (questões, flashcards, histórico);
  * [ ] ⬜ Timeout server-side explícito em chamadas a APIs de terceiros.

---

### S6 — Validação e Sanitização de Entrada
* **Status:** ⬜ PLANEJADO
* **Itens de Controle:**
  * [ ] ⬜ Validação estrita de tipos em todos os endpoints de API Next.js:
    * UUIDs em identificadores;
    * Enums permitidos (ratings, status, targets);
    * Limites de strings e arrays;
    * Números finitos e dentro de faixas válidas;
  * [ ] ⬜ Rejeição de payloads malformados ou campos adicionais não reconhecidos;
  * [ ] ⬜ Pesquisa de estratégia padronizada de validação de schemas antes da adoção de bibliotecas.

---

### S7 — Segurança de Inteligência Artificial
* **Status:** 🟡 PARCIAL
* **Itens Concluídos:**
  * [x] 🟢 Chamadas ao Gemini executadas exclusivamente server-side;
  * [x] 🟢 Chave `GEMINI_API_KEY` isolada no servidor, nunca exposta no cliente;
  * [x] 🟢 Modelo configurável via variável de ambiente com fallback canônico `gemini-3.5-flash`;
  * [x] 🟢 Quotas mensais fail-closed ativas (bloqueio 403 para usuários sem plano e 429 para quota esgotada);
  * [x] 🟢 Stream incompleto/abortado não persiste resposta parcial como completa;
  * [x] 🟢 Contabilidade real baseada em `totalTokenCount` sem dupla contagem de usuário.
* **Itens Pendentes:**
  * [ ] ⬜ Modelo de ameaça para Prompt Injection e Jailbreak no Tutor Socrático;
  * [ ] ⬜ Tratamento seguro de inputs do usuário inseridos em prompts estruturados;
  * [ ] ⬜ Prevenção contra vazamento de System Prompts internos;
  * [ ] ⬜ Filtros contra inserção inadvertida de PII ou credenciais nos prompts.

---

### S8 — Gestão de Segredos e Variáveis de Ambiente
* **Status:** ⬜ PLANEJADO
* **Itens de Controle:**
  * [ ] ⬜ Auditoria de arquivos `.env*` e garantia de inclusão no `.gitignore`;
  * [ ] ⬜ Verificação de que nenhuma chave privilegiada (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`) possui prefixo `NEXT_PUBLIC_`;
  * [ ] ⬜ Varredura do histórico Git para confirmar ausência de credenciais commitadas;
  * [ ] ⬜ Procedimento documentado de rotação de segredos.

---

### S9 — HTTP e Browser Hardening
* **Status:** ⬜ PLANEJADO
* **Itens de Controle:**
  * [ ] ⬜ Implementação de Content Security Policy (CSP) compatível com Next.js 14 App Router;
  * [ ] ⬜ Configuração de cabeçalhos de segurança essenciais:
    * `Strict-Transport-Security` (HSTS);
    * `X-Frame-Options: DENY` ou `frame-ancestors 'none'`;
    * `X-Content-Type-Options: nosniff`;
    * `Referrer-Policy: strict-origin-when-cross-origin`;
    * `Permissions-Policy` restritiva;
  * [ ] ⬜ Proteção contra cache indevido de respostas contendo dados privados (`Cache-Control: no-store`).

---

### S10 — Dependências e Supply Chain
* **Status:** 🟡 EM EXECUÇÃO
* **Itens de Controle:**
  * [x] 🟢 Stack base estabilizada localmente (Next.js `14.2.35`, React `18.3.1`, ESLint `8.57.1`, Vitest `2.1.9`);
  * [x] 🟢 Regra estabelecida: Não executar major upgrades (Next 15 / React 19) durante a recuperação do projeto;
  * [ ] ⬜ Auditoria periódica de vulnerabilidades em dependências (`npm audit`);
  * [ ] ⬜ Validação e integridade contínua do `package-lock.json`.

---

### S11 — Logging Seguro e Observabilidade
* **Status:** ⬜ PLANEJADO
* **Itens de Controle:**
  * [ ] ⬜ Log estruturado de eventos de segurança (falhas de autenticação, negações de RLS, erros 5xx, estouros de cota);
  * [ ] ⬜ **Regra Estrita de Redação de Logs:** Nunca registrar em logs senhas, hashes, JWTs, tokens de sessão, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY` ou dados pessoais sensíveis;
  * [ ] ⬜ Monitoramento de anomalias e tentativas de abuso.

---

### S12 — Suíte de Testes de Segurança
* **Status:** 🟡 EM EXECUÇÃO
* **Itens Concluídos:**
  * [x] 🟢 Testes unitários do Rate Limiter / Quotas fail-closed (13 testes aprovados);
  * [x] 🟢 Testes unitários da integração Gemini / contabilidade de tokens (11 testes aprovados);
* **Itens Pendentes:**
  * [ ] ⬜ Matriz de testes automatizados de autorização:
    * `anon` vs `authenticated`;
    * `usuário A` vs `usuário B` (cross-tenant);
    * `aluno com plano` vs `aluno sem plano`;
    * `conteúdo free preview` vs `conteúdo pago`;
    * `payload válido` vs `payload malformado / truncado`.

---

## 6. Níveis de Prioridade e Classificação

Os itens do Bloco S são categorizados em três níveis rígidos de prioridade:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ 🔴 P0 — BLOQUEANTE PARA PILOTO                                              │
│ Critérios: Falhas que comprometem dados, isolamento entre alunos, exposição │
│ de segredos, bypass de conteúdo pago ou corrupção de estado.                │
│ Exemplo: RLS desabilitado, RPC sem validação de auth.uid(), chave vazada.   │
│ REGRA: NENHUM P0 PODE ESTAR ABERTO PARA INÍCIO DO PILOTO.                   │
├─────────────────────────────────────────────────────────────────────────────┤
│ 🟡 P1 — OBRIGATÓRIO PARA PRODUÇÃO / USUÁRIOS REAIS                          │
│ Critérios: Proteções contra abuso, negação de serviço e ataques automatizados│
│ Exemplo: Rate limiting de APIs caras, input validation rigorosa, headers CSP│
│ REGRA: Exceções exigem risco documentado, mitigação e aprovação formal.     │
├─────────────────────────────────────────────────────────────────────────────┤
│ 🔵 P2 — HARDENING INCREMENTAL E DEFESA EM PROFUNDIDADE                      │
│ Critérios: Melhorias de maturidade, observabilidade avançada e automação.   │
│ Exemplo: WAF avançado com regras customizadas, IA safety scanner dedicado.  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Critérios do Gate Pré-Piloto

Para que o **Bravura Militar** seja autorizado a iniciar a fase de testes com alunos reais (piloto), o Bloco S impõe as seguintes condições mandatórias:

1. **Zero Falhas P0 Abertas:** Todas as tabelas públicas auditadas com RLS habilitado e testado;
2. **Isolamento Confirmado:** Nenhuma RPC `SECURITY DEFINER` permite execução anônima ou passagem de `p_user_id` arbitrário sem validação contra `auth.uid()`;
3. **Proteção de Entitlement:** Conteúdo de aulas pagas inacessível para usuários sem assinatura ativa;
4. **Segurança de Quotas:** IA opera exclusivamente em modo fail-closed, sem liberação gratuita para usuários não autorizados;
5. **Segredos Protegidos:** Nenhuma variável confidencial exposta no bundle do cliente (`NEXT_PUBLIC_`) ou no histórico Git;
6. **Evidência Técnica Registrada:** Todos os itens 🟢 possuem validação reproduzível documentada em relatório formal.

---

## 8. Histórico de Execuções e Auditorias do Bloco S

O banco de dados live do Supabase já possui aplicadas e sincronizadas as seguintes migrations de segurança e integridade de dados:
- `014_backfill_exam_sources`: backfill e vinculação de fontes de exame;
- `015_harden_plan_courses_and_learning_rpcs` (P0-01): RLS de `plan_courses`, separação de policies de `lessons` e proteção de RPCs;
- `016_harden_remaining_security_definer` (P0-02): `search_path = pg_catalog, public, pg_temp` e revogação de privilégios públicos em triggers e RPCs `SECURITY DEFINER`;
- `017_harden_exam_authority_and_user_stats` (P0-03A): autoridade server-side sobre sessões de prova, respostas e estatísticas de usuário via RLS;
- `018_harden_essay_and_ai_authority` (P0-03B): autoridade server-side sobre avaliação de redações (`essays`) e mensagens/tokens de IA (`ai_messages`); tabela `ai_conversations` auditada com RLS existente mantida sem alterações.

Nenhuma dessas migrations está pendente de aplicação no Supabase live; todas já se encontram ativas e com histórico idêntico sincronizado no repositório.

| ID | Data | Descrição do Marco | Status |
| :--- | :--- | :--- | :--- |
| **P0-01** | 03/09/2026 | Hardening da tabela `plan_courses` (RLS + grants restritos), separação de policies de `lessons` (free preview vs plano pago) e blindagem das RPCs `recalculate_skill_mastery`, `record_flashcard_learning_evidence` e `record_question_learning_evidence` (Migration 015 no live). | 🟢 VALIDADO |
| **P0-02** | 04/09/2026 | Auditoria, classificação e hardening com `search_path = pg_catalog, public, pg_temp` e grants restritos das funções e triggers `SECURITY DEFINER` restantes (Migration 016 no live). | 🟢 VALIDADO |
| **P0-03A** | 04/09/2026 | Hardening de autoridade de prova e métricas (`exam_sessions`, `exam_answers`, `user_stats`) contra forjamento por clientes via RLS (Migration 017 no live). | 🟢 VALIDADO |
| **P0-03B** | 04/09/2026 | Hardening de autoridade de redações (`essays`) e mensagens de IA (`ai_messages`) via migration 018 live e isolamento de writes privilegiados no server-side (`ai_conversations` auditada com RLS próprio preservada). Gates locais e 72/72 testes verdes; transição para 🟢 aguarda deploy e smoke real de redação/chat em produção. | 🟡 IMPLEMENTADO E VALIDADO LOCALMENTE |
