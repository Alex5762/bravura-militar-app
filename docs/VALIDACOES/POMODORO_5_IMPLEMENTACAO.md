# ⏱️ Pomodoro — Bloco 5 — Registro de Implementação

**Projeto:** Bravura Militar  
**Bloco:** 5 — Centro TAF, Pomodoro & Raio-X  
**Status:** 🟡 Implementado — validação formal pendente  
**Data do registro:** 02/09/2026

## 1. Escopo

Este documento registra a fundação técnica do Pomodoro implementada no Bloco 5. Ele não declara o recurso como validado nem representa a implementação da UI final.

## 2. Contrato funcional

- ciclo: **25 minutos de foco + 5 minutos de pausa**;
- apenas o tempo de foco é contabilizado como estudo líquido;
- a pausa não cria uma sessão persistida;
- cada ciclo de foco concluído gera uma linha em `study_sessions`;
- interrupções registram o tempo efetivamente decorrido até a interrupção;
- `module_id` é opcional;
- histórico pertence ao usuário autenticado;
- persistência é append-only no fluxo atual.

## 3. Máquina de estados

```text
IDLE → FOCUSING → BREAK → FOCUSING → ...
          │
          └────────→ INTERRUPTED
```

Estados também utilizados pelo domínio: `idle`, `focusing`, `break`, `completed`, `interrupted`.

`completed` e `interrupted` representam o resultado do ciclo; a pausa é parte do ciclo e não uma `study_session`.

## 4. Fonte de verdade do tempo

O timer visual pode utilizar atualização periódica da interface, mas **ticks de `setInterval` não são a fonte de verdade**.

O tempo persistido é calculado no lado servidor a partir de `started_at` e `ended_at`. O cliente não deve conseguir escolher arbitrariamente `net_duration_seconds`.

## 5. Arquitetura implementada

```text
Pomodoro UI
    ↓
/api/pomodoro/sessions
    ↓
Application
    ↓
Pomodoro Domain
    ↓
Server Repository
    ↓
Supabase / study_sessions
```

Princípio do domínio:

> **Banco persiste. Repository acessa. Domínio calcula. UI apresenta.**

## 6. Arquivos implementados

| Camada | Arquivo | Marco |
|---|---|---|
| Domínio | `src/lib/pomodoro/domain.ts` | `3d17ac38b413a91967c949ee32e81bfd1c829635` |
| Tipos | `src/types/pomodoro.ts` | `d2457feed47dc2d7df53496df696b72b23d4aaaa` |
| Application | `src/lib/pomodoro/application.ts` | `0b07ef7b209e721fd891bf745073211cde34aa9f` |
| Repository | `src/lib/pomodoro/server-repository.ts` | `b26ea9f5f5899a5b642893fa987c1ac459e1f6ba` |
| API | `src/app/api/pomodoro/sessions/route.ts` | `e9c8a4ba83c555a073619ccd7ad88a8c1a3f5e87` |

## 7. API

### GET `/api/pomodoro/sessions`

Retorna o histórico de sessões do usuário autenticado. Aceita filtros opcionais de período e limite.

### POST `/api/pomodoro/sessions`

Ações disponíveis:

- `start` — prepara/inicia o ciclo no lado da aplicação, sem persistir uma sessão finalizada;
- `finish` — encerra e persiste o ciclo como concluído conforme as regras do domínio/repositório;
- `interrupt` — encerra e persiste o ciclo como interrompido.

A API exige autenticação e valida os dados recebidos antes da persistência.

## 8. Schema live

A tabela vigente é `public.study_sessions`:

- `id uuid`;
- `user_id uuid`;
- `started_at timestamptz`;
- `ended_at timestamptz`;
- `net_duration_seconds integer`;
- `status text` com `completed | interrupted`;
- `module_id uuid` opcional;
- `created_at timestamptz`;
- `updated_at timestamptz`.

Há constraints para duração não negativa, status permitido e ordem temporal.

RLS está habilitado em `study_sessions`.

## 9. Segurança

- usuário é obtido a partir da sessão autenticada;
- `user_id` não é uma autoridade fornecida livremente pela UI;
- histórico é consultado por usuário;
- duração líquida é calculada no servidor;
- não há exposição de `net_duration_seconds` como valor livre para o cliente;
- a tabela possui RLS habilitado.

## 10. Limites atuais

O Pomodoro ainda **não deve ser marcado como validado**.

Pendências antes do fechamento formal:

1. implementar a UI/timer visual;
2. validar transições e comportamento de pausa/interrupção no fluxo real;
3. verificar proteção contra finalização duplicada/concorrrente;
4. resolver a semântica de encerramento antecipado de `finish` para garantir que a regra de 25 minutos não seja burlada;
5. validar integração com dashboard;
6. executar revisão de segurança e isolamento;
7. executar testes disponíveis e registrar a limitação de não haver Vitest configurado;
8. revisar UX mobile;
9. registrar resultado final no documento de validação do Bloco 5.

## 11. Estado

**🟡 IMPLEMENTADO / NÃO VALIDADO**

A fundação técnica está presente, mas o Pomodoro completo só poderá ser considerado concluído após a implementação visual e a validação do fluxo ponta a ponta.
