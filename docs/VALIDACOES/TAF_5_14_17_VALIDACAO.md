# 🔎 Validação 5.14.17 — Correção pós-auditoria do TAF

**Projeto:** Bravura Militar  
**Item:** 5.14.17 — Correção pós-auditoria do TAF  
**Data do fechamento:** 02/09/2026  
**Status:** 🟢 APROVADO FUNCIONALMENTE — 🟡 HARDENING/UX CONTROLADOS  
**Blocker:** 🔴 Nenhum identificado

---

## 1. Objetivo

Corrigir a implementação do Centro TAF após a auditoria anterior, reconciliando código e arquitetura ao schema canônico do Supabase live, preservando o domínio já existente e eliminando os desvios introduzidos pela implementação anterior.

A fonte de verdade para o modelo de dados é o banco live documentado em `docs/TAF_CANONICAL.md`.

---

## 2. Diagnóstico da implementação anterior

A implementação auditada anteriormente utilizava um modelo incompatível com o banco live, incluindo nomes de campos e relações diferentes, além de comportamento incompatível com o contrato append-only.

Também havia risco de seleção arbitrária de perfil e acesso direto indevido ao Supabase pela página do TAF.

A auditoria também identificou que não seria aceitável considerar como oficiais os critérios militares inseridos pelo agente sem fonte autoritativa.

---

## 3. Correções confirmadas

### 🟢 Schema e Repository

- Repository alinhado aos campos canônicos do Supabase live.
- `taf_profiles`, `taf_tests`, `taf_criteria` e `taf_results` são tratados conforme o schema vigente.
- Histórico ordenado por `recorded_at` e `created_at`.
- Persistência de novos resultados permanece append-only.
- `source` é forçado para `manual` na entrada V1.

### 🟢 Autenticação e isolamento

- O usuário autenticado é resolvido no lado servidor.
- A API não recebe `userId` arbitrário do cliente.
- O resultado é associado ao usuário autenticado.
- As políticas RLS live preservam o isolamento por usuário.

### 🟢 Seleção de perfil

- Removido o fallback automático para o primeiro perfil.
- O perfil precisa ser selecionado explicitamente quando houver múltiplos perfis.
- Os testes apresentados pertencem ao perfil selecionado.
- Não foi identificado cross-contamination entre perfis no fluxo auditado.

### 🟢 Arquitetura

Fluxo confirmado:

`/taf → Application → Repository → Supabase`

A página não acessa diretamente o Supabase para carregar ou persistir os dados do domínio.

### 🟢 Registro de desempenho

- Modal registra `tafTestId`, valor, data/hora, tentativa e observações.
- API valida o teste antes da persistência.
- Limite de tentativas é respeitado pela validação de domínio/API.
- Valores negativos são rejeitados.
- Datas inválidas são rejeitadas.
- Tempo é convertido para segundos.
- Falhas de rede/persistência são tratadas.
- Duplo clique normal é bloqueado durante o envio.

### 🟢 Manual ≠ oficial

A interface identifica o registro como manual e informa explicitamente que os resultados declarados pelo aluno não constituem medição presencial nem validação oficial do concurso.

Não foi encontrado, no fluxo atual, uso de linguagem que transforme registro manual em resultado oficial, nível físico, chance de aprovação, previsão, prescrição de treino ou diagnóstico.

### 🟢 Histórico e append-only

- Histórico é preservado.
- Não existe fluxo de edição/exclusão para resultados.
- Não foram encontradas policies live de UPDATE/DELETE para `taf_results`.

### 🟢 Métricas e evolução

- `latest` utiliza o registro cronologicamente mais recente.
- `best` respeita a direção do critério.
- `gap` é calculado e limitado a zero.
- `criterionMet` respeita o bound cadastrado.
- Tendência exige pelo menos dois registros e respeita a semântica da métrica.
- Evolução utiliza registros reais e a referência do critério.
- Não há curva ideal artificial, projeção ou previsão de desempenho.

### 🟢 Critérios oficiais

Nenhum conjunto de critérios militares foi considerado oficialmente válido com base apenas em seeds anteriores do agente.

Os critérios oficiais continuam condicionados à alimentação posterior a partir de fontes autoritativas dos editais correspondentes.

### 🟢 Migration 013

A migration 013 foi tratada como histórico/documentação do schema existente e **não foi reaplicada ao banco live**.

Diferenças documentais remanescentes na migration não foram usadas como justificativa para alterar o banco canônico.

---

## 4. Matriz de aceite funcional

| Requisito | Status |
|---|---|
| Schema do código alinhado ao Supabase live | 🟢 |
| Repository usa campos canônicos | 🟢 |
| Application respeita arquitetura | 🟢 |
| `/taf` sem acesso direto indevido ao Supabase | 🟢 |
| Usuário autenticado resolvido no servidor | 🟢 |
| Isolamento por `user_id` | 🟢 |
| Seleção explícita de perfil | 🟢 |
| Testes pertencem ao perfil selecionado | 🟢 |
| Resultado vinculado ao teste correto | 🟢 |
| `source` manual | 🟢 |
| Manual ≠ oficial | 🟢 |
| Append-only | 🟢 |
| Limite de tentativa | 🟢 |
| Valor não negativo | 🟢 |
| Data inválida rejeitada | 🟢 |
| Tempo convertido corretamente | 🟢 |
| Latest/best/gap | 🟢 |
| Trend | 🟢 |
| Evolução com dados reais | 🟢 |
| Histórico preservado | 🟢 |
| Critérios militares inventados como oficiais | 🟢 Não utilizados |
| Migration 013 não reaplicada | 🟢 |
| Falha de autenticação | 🟢 |
| Teste inexistente | 🟢 |
| Tentativa inválida | 🟢 |
| Falha de persistência/rede | 🟢 |
| Duplo clique normal | 🟢 |

---

## 5. Dívidas controladas — não blockers

### 🟡 Cobertura de testes por camada

Existem testes de domínio substanciais, cobrindo as principais regras matemáticas e semânticas do TAF. Entretanto, não há cobertura dedicada equivalente de Repository/Application/integration para autenticação, seleção de perfil e isolamento.

Além disso, a infraestrutura declarada no repositório não permite afirmar de forma reproduzível a execução de uma suíte Vitest completa. Portanto, **não é válido registrar “33/33 Vitest executados” como evidência** neste fechamento.

A ausência dessa cobertura não foi identificada como critério formal impeditivo do item 5.14.17.

### 🟡 Troca de perfil com modal aberto

Se o usuário trocar de perfil enquanto o modal de registro estiver aberto, pode haver uma janela em que o modal ainda representa os testes do perfil anterior enquanto a página já indica o novo perfil.

É uma inconsistência contextual de UX, não uma falha de isolamento ou persistência.

### 🟡 Troca de teste e tentativa

Ao trocar de teste no modal, o estado da tentativa pode permanecer temporariamente incompatível com o limite do novo teste. A API rejeita uma tentativa inválida antes da persistência.

### 🟡 Entrada numérica permissiva

O uso de `parseFloat` na interface pode aceitar strings parcialmente numéricas como `25abc`. O domínio/API continuam protegendo a persistência, mas a validação de UX pode ser endurecida posteriormente.

### 🟡 Outros pontos menores

- O refresh após salvar não é aguardado antes do fechamento do modal.
- Registros no mesmo dia podem compartilhar o mesmo rótulo `DD/MM` no eixo do gráfico.
- A ordenação da série de evolução possui uma oportunidade de endurecimento adicional para empates exatos de `recorded_at`.

Nenhum desses pontos foi classificado como blocker funcional do item.

---

## 6. Regras preservadas

Este fechamento não autoriza a introdução de:

- GPS;
- smartwatch obrigatório;
- medição automática de exercícios;
- validação biomecânica;
- detector de mentira/plausibilidade física;
- diagnóstico;
- personal trainer;
- prescrição automática individualizada;
- chance de aprovação;
- ranking físico;
- risco de lesão;
- previsão/projeção de desempenho;
- incremento diário fixo.

O TAF continua sendo tratado como evolução do aluno em relação ao índice do edital, sem transformar registros declarados em validação física oficial.

---

## 7. Decisão final do Gate

> **🟢 5.14.17 — APROVADO FUNCIONALMENTE**  
> **🟡 HARDENING/UX — DÍVIDAS CONTROLADAS**  
> **🔴 BLOCKERS — NENHUM IDENTIFICADO**

A implementação atual está coerente com o contrato funcional e arquitetural auditado. As pendências restantes são de cobertura de testes e refinamento de UX/hardening, sem evidência de falha crítica que impeça a continuidade.

A aprovação não significa que os critérios militares já estejam oficialmente preenchidos no banco. Essa etapa permanece dependente de fontes autoritativas dos editais.

---

## 8. Próximo passo

Encerrar o item 5.14.17 e avançar para o próximo gate da sequência de auditoria, mantendo este documento como registro da decisão e evitando novas alterações no TAF sem requisito explícito.
