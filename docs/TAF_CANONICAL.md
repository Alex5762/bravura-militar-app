# Centro TAF — Contrato Canônico V1

> Fonte de verdade do TAF: schema live do Supabase. Este documento descreve o contrato atual e evita o uso do modelo legado `taf_logs`.

## Modelo

- `taf_profiles`: perfil por `target_exam` + `edital` + `profile_name`, com `sex`, `category`, faixa etária e `active`.
- `taf_tests`: testes vinculados a `taf_profile_id`, com `metric_type`, `unit`, `attempts_allowed`, `time_limit_seconds` e `sort_order`.
- `taf_criteria`: um critério canônico por `taf_test_id`, com `minimum_value` e/ou `maximum_value` e `direction`.
- `taf_results`: resultado declarado pelo aluno, vinculado a `user_id` e `taf_test_id`, com `attempt_number`, `value`, `recorded_at`, `source` e `notes`.

## Semântica

- `minimum`: maior valor é melhor (ex.: repetições/distância).
- `maximum`: menor valor é melhor (ex.: tempo).
- `latest`: resultado mais recente.
- `best`: melhor resultado segundo a direção do critério.
- `gap`: distância restante até o critério, nunca negativa.
- Menos de dois resultados não produzem tendência.
- O gráfico usa apenas registros reais e a referência do critério; não existe curva ideal artificial.

## Proveniência

`taf_results.source` suporta `manual`, `watch`, `external_app` e `official_test`. A UI V1 expõe apenas `manual`.

Resultado manual **não é medição oficial nem validação física realizada pela plataforma**.

## Integridade

- Resultados são append-only no contrato V1: não há fluxo de DELETE ou UPDATE.
- RLS limita leitura e inserção de `taf_results` ao próprio `user_id`.
- A aplicação resolve o usuário autenticado; a UI não fornece `userId` arbitrário.
- Seleção de perfil é explícita. Não existe fallback arbitrário para `profiles[0]`.
- Critérios oficiais não devem ser inventados ou populados sem fonte autoritativa do edital.

## Arquitetura

`/taf → UI → Application → TAF Repository/Domain → Supabase`

Banco persiste. Repository acessa. Domínio calcula. UI apresenta.

## Migration histórica

A migration histórica relacionada ao TAF documenta uma etapa de implementação e **não deve ser reaplicada ao banco live**. O schema live é a autoridade para nomes, tipos, constraints e políticas.
