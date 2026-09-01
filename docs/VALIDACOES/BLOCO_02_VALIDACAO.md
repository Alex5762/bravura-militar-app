# 🔎 Validação do Bloco 2 — Hub Principal, Cursos & Player

**Projeto:** Bravura Militar  
**Bloco:** 2 — Hub Principal, Cursos & Player  
**Status:** 🟢 VALIDADO — HARDENING CONCLUÍDO  
**Data do fechamento:** 31/08/2026

## 1. Objetivo

Implementar a fundação da experiência de aprendizagem do Bravura Militar: catálogo de cursos, trilhas e módulos, player de aulas, progresso do aluno, anotações, integração com o Supabase e base de autorização por plano.

## 2. Implementação auditada

A implementação inicial do Bloco 2 foi revisada independentemente e apresentou três pendências principais:

1. policy de `lessons` sem controle adequado de acesso por preview/plano;
2. falhas de persistência de progresso/anotações sem tratamento explícito do retorno do Supabase;
3. fallback de curso/aula inexistente para conteúdo arbitrário.

Uma rodada corretiva foi executada pelo agente e posteriormente reavaliada.

## 3. Correções confirmadas

### 🟢 Autorização de aulas

A policy de leitura de `lessons` considera curso publicado como pré-condição e, em seguida, conteúdo de preview ou assinatura/plano aplicável. Assim, conteúdo de curso não publicado não fica acessível por essas condições.

### 🟢 Persistência

Os `upsert`s de progresso e anotações verificam explicitamente `error`. Em falha de persistência, o estado otimista do progresso é revertido e a falha é tratada em vez de ser apresentada silenciosamente como sucesso.

### 🟢 Rotas e recursos inexistentes

Foram removidos os fallbacks que poderiam abrir o primeiro curso ou a primeira aula quando o recurso solicitado não existisse. Curso ou aula inválidos passam a produzir estado de recurso não encontrado.

## 4. Validação por Agent Skills

O executor registrou a utilização das skills homologadas previstas na matriz do projeto:

- `supabase-official` — integração, persistência e acesso aos dados;
- `postgresql-supabase-best-practices` — migrations, RLS, policies e integridade;
- `react-nextjs-best-practices` — player, estados e comportamento da interface;
- `security-review` — autorização e exposição indevida de conteúdo;
- `systematic-debugging` — investigação e correção das falhas encontradas.

A revisão independente confirmou no código as correções críticas solicitadas após a primeira auditoria e o hardening da regra de publicação.

## 5. Critérios de aceite

### Catálogo

- [x] Catálogo de cursos implementado.
- [x] Busca/filtros implementados.
- [x] Trilhas e módulos implementados.
- [x] Navegação para curso/aula implementada.

### Player

- [x] Player de aula implementado.
- [x] Conteúdo teórico/material de apoio estruturado.
- [x] Marcação de aula concluída.
- [x] Progresso persistido.
- [x] Anotações persistidas.
- [x] Falhas de persistência tratadas.
- [x] Recursos inexistentes não fazem fallback para outro conteúdo.

### Banco e segurança

- [x] Tabelas de cursos, módulos, aulas e progresso.
- [x] Foreign keys e índices previstos.
- [x] RLS para dados de progresso.
- [x] Controle de acesso às aulas por preview/plano implementado.
- [x] Curso não publicado bloqueia o acesso às aulas.
- [x] Revisão de segurança realizada.

### Qualidade

- [x] Build/typecheck/lint reportados como aprovados pelo executor.
- [x] Relatório de execução atualizado.
- [x] Skills obrigatórias registradas.
- [x] Auditoria independente realizada.
- [x] Correções críticas confirmadas no código.
- [x] Hardening de publicação concluído.

## 6. Hardening de publicação

A ressalva registrada na primeira aprovação foi resolvida com uma migration adicional de hardening. A regra final exige que o curso esteja publicado antes que a condição de preview ou assinatura/plano seja avaliada para permitir a leitura da aula.

Cenários esperados:

| Curso | Aula | Assinatura | Resultado |
|---|---|---|---|
| Publicado | Preview | Não | ✅ Permitido |
| Publicado | Premium | Compatível | ✅ Permitido |
| Publicado | Premium | Não | ❌ Negado |
| Não publicado | Preview | Não | ❌ Negado |
| Não publicado | Premium | Compatível | ❌ Negado |
| Publicado | Premium | Plano incompatível | ❌ Negado |

## 7. Decisão final

> **🟢 BLOCO 2 — VALIDADO E FECHADO**

As pendências críticas encontradas na primeira auditoria foram corrigidas, o hardening de publicação foi concluído e as correções foram confirmadas no estado posterior do repositório. O bloco está liberado para continuidade do desenvolvimento.

## 8. Próximo passo

Avançar para o Bloco 3 — Simulados, Caderno de Erros & Flashcards, aplicando a Matriz de Agent Skills por Bloco desde o início da implementação e exigindo evidências verificáveis no relatório de execução.
