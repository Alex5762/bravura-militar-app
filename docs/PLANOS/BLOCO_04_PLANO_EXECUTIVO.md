# 🪖 Plano Executivo — Bloco 4

**Projeto:** Bravura Militar  
**Bloco:** 4 — Oficina de Redação & IA Assistente  
**Status:** 🟡 PLANEJADO — aguardando aprovação para execução

> Este documento transforma o plano geral em uma especificação executável. Deve ser revisado e aprovado antes da implementação.

## 1. Autoridade

Ordem obrigatória: `docs/GOVERNANCA.md` → `ARCHITECTURE.md` → este plano → critérios de aceite/validação → Agent Skills.

Skills não podem alterar arquitetura ou produto silenciosamente. Se houver conflito real, registrar a divergência antes de uma mudança arquitetural relevante.

## 2. Objetivo

Entregar duas capacidades:

### IA Assistente 24/7
- chat conversacional;
- streaming;
- histórico;
- contexto de estudo validado;
- resolução/explicação de questões;
- rate limiting e controle de consumo;
- integração segura com o provedor de IA.

### Oficina de Redação
- seleção/identificação de concurso e tema;
- folha/editor digital;
- contador de linhas conforme regra do produto;
- envio e persistência;
- avaliação por cinco competências;
- nota e feedback estruturados;
- histórico;
- estados `pending`, `evaluating`, `evaluated`, `error`.

## 3. Escopo

**Incluído:** `/ia`, `/redacao`, API segura, streaming SSE/equivalente, histórico, consumo/rate limit, `essays`, avaliação estruturada, RLS, tratamento de falhas e observabilidade mínima.

**Fora:** Stripe/billing, certificados, TAF, sistema administrativo completo, fine-tuning de modelo próprio e novo provedor sem necessidade comprovada.

## 4. Arquitetura alvo

```text
Next.js UI (/ia, /redacao)
        ↓ autenticação
API Route / Server
   ↙           ↘
Supabase       Provedor IA
Postgres/RLS   Gemini
```

**Regra crítica:** a API key nunca chega ao navegador. Chamadas ao provedor externo ocorrem no servidor.

## 5. IA — fluxo

```text
Mensagem
 ↓
auth.uid()
 ↓
validar entrada
 ↓
verificar plano/limite real
 ↓
validar contexto permitido
 ↓
chamar IA no servidor
 ↓
stream para cliente
 ↓
persistir histórico/consumo confiáveis
```

Não confiar no cliente para `user_id`, plano, limite, consumo ou permissões. Validar tamanho/formato da entrada e aplicar rate limiting.

## 6. Streaming

- autenticação e limites antes da chamada;
- resposta progressiva;
- tratar interrupção/timeout;
- não marcar resposta parcial como concluída sem confirmação adequada;
- consumo oficial registrado no lado confiável;
- erro do provedor não pode virar resposta válida.

## 7. Consumo e rate limiting

O servidor deve ser a fonte de verdade para:

- plano/limite aplicável;
- consumo acumulado;
- período;
- bloqueio por limite.

O navegador não pode aumentar limite, zerar consumo, escolher plano premium ou informar tokens artificialmente.

Se billing ainda não existir, usar a estrutura de planos existente sem implementar Stripe neste bloco.

## 8. Histórico e contexto

`ai_conversations` permanece associado ao usuário e protegido por RLS.

Contextos permitidos incluem aula, disciplina, questão, concurso, redação e conversa atual. O servidor deve validar que o recurso/contexto pertence ao usuário e pode ser usado.

Princípio: mínimo necessário. Não enviar ao modelo dados privados irrelevantes.

## 9. Prompt injection

Separar claramente:

- instruções do sistema;
- regras do produto;
- contexto recuperado;
- mensagem do usuário.

Mensagem do usuário nunca ganha autoridade sobre segurança, plano, limites ou autorização.

Testar tentativas de:
- revelar prompt interno;
- ignorar limite do plano;
- fingir ser administrador;
- acessar dados de outro usuário.

Controles críticos devem existir fora do prompt.

## 10. Oficina de Redação — dados

Usar `essays` conforme arquitetura atual:

`user_id`, `target_exam`, `theme`, `student_text`, `ai_evaluation`, `total_score`, `status`, `submitted_at`, `evaluated_at`.

Se houver alteração de schema, criar migration própria e documentada.

## 11. Fluxo da redação

```text
Aluno escreve
 ↓
validação UX
 ↓
auth + validação server-side
 ↓
essay = pending
 ↓
evaluating
 ↓
IA avalia
 ↓
validar estrutura da saída
 ↓
persistir resultado
 ↓
evaluated
```

Falha de IA/infra: `error`, mensagem clara e nenhuma nota falsa.

## 12. Cinco competências

Avaliar:

1. Adequação ao Tema e Gênero Textual;
2. Domínio da Norma Culta da Língua;
3. Estruturação dos Parágrafos e Coesão;
4. Seleção e Defesa de Argumentos;
5. Proposta de Conclusão / Solução.

Cada competência deve ter nota + justificativa/feedback. A nota total deve ser derivada das competências.

Não chamar critérios de uma banca de “oficiais” sem fonte/documentação correspondente.

## 13. Validação da saída da IA

Nunca persistir cegamente a saída do modelo como avaliação oficial.

Validar schema/JSON, cinco competências, tipos, limites das notas, coerência da nota total e conteúdo esperado.

Saída inválida não pode virar `evaluated`; deve entrar em `error` ou retry controlado.

## 14. Privacidade/RLS

Revisar especialmente `essays`, `ai_conversations` e qualquer tabela nova.

Garantir isolamento por usuário, inclusive quando IDs forem adulterados.

Funções `SECURITY DEFINER` devem validar `auth.uid()`, restringir parâmetros e definir `search_path` seguro.

Não colocar redações, API keys ou dados privados desnecessários em logs.

## 15. Concorrência/idempotência

Controlar:
- duas avaliações simultâneas da mesma redação;
- retries duplicando consumo;
- mensagens duplicadas;
- transições de status fora de ordem.

Refresh, perda de conexão e retry devem ter comportamento definido.

## 16. Falhas

- IA indisponível → erro explícito;
- timeout → estado coerente + retry seguro;
- stream interrompido → não fingir conclusão;
- output inválido → não persistir como avaliado;
- banco indisponível → não declarar persistência bem-sucedida;
- limite atingido → bloquear conforme regra real.

Sem fallback fake para contornar regras reais.

## 17. Skills

Obrigatórias para validação do Bloco 4:

- `supabase-official`;
- `react-nextjs-best-practices`;
- `security-review`;
- `systematic-debugging`.

`postgresql-supabase-best-practices` torna-se obrigatória se houver alteração de schema, migration, RLS, policy, trigger, função ou persistência SQL.

## 18. Critérios de aceite — IA

- [ ] `/ia` protegido por autenticação.
- [ ] API key não exposta.
- [ ] streaming funcional.
- [ ] erros de streaming tratados.
- [ ] histórico persistido e isolado.
- [ ] rate limit aplicado no servidor.
- [ ] consumo oficial não manipulável pelo cliente.
- [ ] contexto validado.
- [ ] prompt injection não bypassa controles.
- [ ] retry/replay controlado.

## 19. Critérios de aceite — Redação

- [ ] criação autenticada.
- [ ] validação de entrada.
- [ ] estados corretos.
- [ ] cinco competências avaliadas.
- [ ] saída da IA validada.
- [ ] nota total coerente.
- [ ] resultado persistido.
- [ ] histórico funcional.
- [ ] RLS validado.
- [ ] retry não duplica avaliação oficial.
- [ ] falha não gera nota falsa.

## 20. Testes de segurança obrigatórios

A. API key: não aparece no browser/build público.  
B. `user_id`: adulteração não troca identidade real.  
C. plano: cliente não consegue promover o próprio plano.  
D. consumo: cliente não consegue zerar/falsificar consumo.  
E. conversa: ID de outro usuário → acesso negado.  
F. redação: ID de outro usuário → acesso negado.  
G. prompt injection → regras continuam válidas.  
H. output inválido → não vira avaliação oficial.  
I. spam/replay → rate limit/idempotência.  
J. logs → sem segredos ou conteúdo privado desnecessário.

## 21. Regressão

Executar:

- build;
- typecheck;
- lint;
- testes existentes;
- testes de API/RPC/RLS quando aplicável;
- streaming;
- falha do provedor;
- retry;
- histórico;
- redação ponta a ponta;
- mobile básico.

Build verde sozinho não é critério suficiente.

## 22. Documentação

Após implementação, atualizar:

`docs/VALIDACOES/RELATORIO_EXECUCAO_BLOCO_04.md`

Registrar implementação, arquivos/migrations, APIs/RPCs, skills, evidências, problemas, correções, testes, critérios de aceite, pendências e divergências do plano.

## 23. Fechamento

```text
Plano aprovado
 ↓
Implementação
 ↓
Testes
 ↓
Skills
 ↓
Evidências
 ↓
Relatório
 ↓
Auditoria independente
 ↓
Correções finais
 ↓
🟢 VALIDADO
```

O executor não pode declarar o bloco validado apenas por terminar a implementação.

## 24. Gate de aprovação

Este documento **não autoriza implementação automaticamente**.

Depois da revisão deste plano, o responsável pelo projeto poderá aprová-lo com:

> 🟢 **PLANO DO BLOCO 4 APROVADO PARA EXECUÇÃO**

Somente então o Antigravity deve iniciar a implementação.