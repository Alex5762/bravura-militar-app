# Centro TAF — Contrato Canônico V1

> **Fonte de verdade do TAF:** schema live do Supabase. Este documento descreve o contrato vigente e evita o uso do modelo legado `taf_logs`.

## Modelo vigente

- `taf_profiles`: perfil por `target_exam` + `edital` + `profile_name`, com dados opcionais de sexo, categoria e faixa etária.
- `taf_tests`: testes vinculados a `taf_profile_id`, com `metric_type`, `unit`, `attempts_allowed`, `time_limit_seconds` e `sort_order`.
- `taf_criteria`: critério por `taf_test_id`, com `minimum_value` e/ou `maximum_value` e `direction`.
- `taf_results`: resultado declarado pelo aluno, vinculado a `user_id` e `taf_test_id`, com tentativa, valor, data, proveniência e observações.

## Semântica

- `minimum`: maior valor é melhor (ex.: repetições/distância).
- `maximum`: menor valor é melhor (ex.: tempo).
- `latest`: resultado mais recente por data.
- `best`: melhor resultado segundo a direção do critério.
- `gap`: distância restante até o critério, nunca negativa.
- Com menos de dois resultados, tendência não é inferida.
- Gráficos usam registros reais e referência do critério; não existe curva ideal artificial.

## Métricas V1

1. **Repetições** — maior valor é melhor.
2. **Distância** — maior valor é melhor.
3. **Tempo** — menor valor é melhor.

Isometria pode ser representada como tempo em segundos. O contrato não presume um formato específico para cada edital além dos dados efetivamente configurados no banco.

## Proveniência

`taf_results.source` suporta:

- `manual`
- `watch`
- `external_app`
- `official_test`

A UI V1 expõe registro manual.

> **Resultado manual não é medição oficial nem validação física realizada pela plataforma.**

## Integridade e segurança

- fluxo V1 é append-only: não existe operação de DELETE ou UPDATE para resultados;
- RLS está habilitado em `taf_results`;
- o usuário é resolvido pela autenticação, não pela UI;
- seleção do perfil é explícita;
- não existe fallback arbitrário para o primeiro perfil;
- tentativa deve respeitar os limites configurados em `taf_tests.attempts_allowed`;
- critérios oficiais não devem ser inventados ou apresentados sem fonte autoritativa.

## O que o TAF não faz

O V1 não realiza:

- GPS;
- medição automática de exercícios;
- validação biomecânica;
- detecção de mentira/plausibilidade física;
- diagnóstico;
- prescrição individual automática;
- ranking físico;
- previsão de aprovação;
- risco de lesão;
- percentual artificial de progresso;
- curva de evolução inventada.

## Arquitetura

```text
/taf
  ↓
UI
  ↓
Application
  ↓
TAF Repository + Domain
  ↓
Supabase
```

> **Banco persiste. Repository acessa. Domínio calcula. UI apresenta.**

## Estado de validação

O marco **TAF 5.14.17** foi considerado funcionalmente aprovado, com débitos técnicos/UX controlados registrados no respectivo relatório de validação. Isso não significa que todo o Bloco 5 esteja concluído.

## Migration

A migration histórica do Bloco 5 não deve ser reaplicada cegamente ao banco live. O schema live é a autoridade para nomes, tipos, constraints e policies.
