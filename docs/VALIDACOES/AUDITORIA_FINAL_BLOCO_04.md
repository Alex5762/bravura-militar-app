# Auditoria Final — Bloco 4

**Projeto:** Bravura Militar  
**Bloco:** 4 — Oficina de Redação & IA Assistente  
**Data:** 01/09/2026  
**Escopo:** auditoria do estado implementado + fechamento da especificação + correções críticas

## 1. Resultado

O Bloco 4 já possuía uma implementação extensa, mas o relatório de execução estava marcado como `IMPLEMENTADO / AGUARDANDO AUDITORIA INDEPENDENTE`. A auditoria encontrou divergências entre o plano e a implementação que impediam a homologação final.

### Achados críticos

1. **Fallback fake em produção:** `src/lib/gemini.ts` devolvia respostas simuladas quando a API estava sem chave ou falhava. Isso contradiz a regra de que falha de IA deve gerar erro explícito e nunca uma avaliação/resposta falsa.
2. **Avaliação de redação sem validação estrutural suficiente:** notas inválidas ou campos ausentes podiam receber valores padrão por meio de `||`, permitindo transformar saída inválida em avaliação oficial.
3. **Estados incompletos:** a migration 007 não contemplava `evaluating` e `error`, embora o plano exija esses estados.
4. **Retry/replay não estava protegido de forma suficiente:** uma redação já avaliada podia ser submetida novamente ao endpoint, e a quota era apenas consultada antes da criação/atualização.
5. **Plano executivo estava com status textual antigo (`PLANEJADO`) apesar da implementação existente.**
6. **Abstração de provedor ainda é parcial:** a aplicação concentra a chamada em `gemini.ts`, mas o contrato de domínio ainda não está desacoplado de forma completa para múltiplos provedores. Isso fica registrado como evolução arquitetural, não como justificativa para inventar outro plano dentro do Bloco 4.

## 2. Decisões consolidadas

- O servidor é a autoridade para autenticação, autorização, quota, estado e persistência.
- Nenhum fallback simulado é aceito como resultado de produção.
- Falha, timeout ou saída inválida da IA deve resultar em `error` ou retry seguro.
- Uma redação não pode receber `evaluated` sem saída estruturada validada.
- A nota total é derivada das cinco competências e não aceita valor arbitrário vindo do modelo.
- Os estados oficiais da redação são `draft`, `pending`, `evaluating`, `evaluated`, `error` e `rejected`.
- O aluno pode errar durante o estudo; o erro é evidência para diagnóstico, não punição.
- A IA deve usar a menor intervenção necessária e não substituir o raciocínio do aluno.
- Questões existentes/validadas têm prioridade sobre geração dinâmica.
- Simulados são distintos da prática e devem representar o exame-alvo.
- O mapa do aluno deve representar habilidades e evidências, não apenas percentual de conclusão.

## 3. Critério de fechamento

O Bloco 4 somente pode ser marcado como `VALIDADO` após:

- correções críticas aplicadas;
- migration de estados aplicada/registrada;
- build/typecheck/lint executados em ambiente de execução;
- testes de autenticação, RLS, quota, retry/idempotência e falhas da IA;
- teste ponta a ponta da redação;
- confirmação de que nenhuma falha de provedor gera nota ou resposta simulada como se fosse real.

**Status desta auditoria:** correções de código/documentação em andamento; homologação final depende da execução dos testes no ambiente do projeto.
