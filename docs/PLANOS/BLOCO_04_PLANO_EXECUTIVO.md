# 🪖 Plano Executivo — Bloco 4

**Projeto:** Bravura Militar  
**Bloco:** 4 — Oficina de Redação & IA Assistente  
**Status:** 🟡 PLANEJADO — aguardando aprovação para execução

> Este documento transforma o plano geral em uma especificação executável. Deve ser revisado e aprovado antes da implementação.

## 1. Autoridade

Ordem obrigatória: `docs/GOVERNANCA.md` → `ARCHITECTURE.md` → este plano → critérios de aceite/validação → Agent Skills.

Skills não podem alterar arquitetura ou produto silenciosamente. Se houver conflito real, registrar a divergência antes de uma mudança arquitetural relevante.

## 2. Objetivo

Entregar duas capacidades integradas ao ciclo de estudo:

### IA Assistente 24/7
- chat conversacional;
- streaming;
- histórico;
- contexto de estudo validado;
- resolução e explicação de questões;
- ajuda de gramática e escrita;
- recomendações de livros e materiais com base em fontes controladas;
- rate limiting e controle de consumo;
- integração segura com o provedor de IA.

### Oficina de Redação
- seleção/identificação de concurso e tema;
- folha/editor digital;
- contador de linhas conforme regra do produto;
- envio e persistência;
- avaliação por cinco competências;
- nota e feedback estruturados;
- histórico e evolução por competência;
- estados `pending`, `evaluating`, `evaluated`, `error`.

## 3. Escopo

**Incluído:** `/ia`, `/redacao`, AI Gateway/AI Service, streaming SSE/equivalente, histórico, consumo/rate limit, `essays`, avaliação estruturada, RLS, tratamento de falhas, evolução pedagógica mínima e observabilidade mínima.

**Fora:** Stripe/billing, certificados, TAF, sistema administrativo completo, fine-tuning de modelo próprio e dependência obrigatória de múltiplos provedores em todas as operações.

## 4. Arquitetura de IA — regra fundamental

O produto **não pode ficar acoplado a um modelo específico**.

```text
Next.js UI (/ia, /redacao)
        ↓ autenticação
AI Gateway / AI Service (servidor)
        ↓
Roteamento por tarefa/política
   ├── Modelo principal
   ├── Modelo secundário
   └── Fallback controlado
        ↓
Provedor(es) selecionado(s)
```

A aplicação chama capacidades de domínio (`chat`, `answerQuestion`, `evaluateEssay`) e não APIs de provedores diretamente.

**Regra crítica:** nenhuma API key chega ao navegador. Chamadas externas ocorrem no servidor.

A V1 deve operar com **no máximo 2–3 modelos/provedores ativos**. Os demais podem participar do benchmark sem se tornarem dependências de produção.

## 5. Benchmark obrigatório antes da escolha definitiva

A escolha dos modelos da V1 **não será feita por reputação geral ou preço isolado**.

Candidatos: **GPT/Luna, Gemini, Claude, DeepSeek, Qwen, Kimi e Grok**.

O benchmark deve usar tarefas reais ou representativas do Bravura e produzir evidências comparáveis.

### Dimensões

1. criação de simulados baseada em provas anteriores;
2. novidade e ausência de repetição/paráfrase excessiva;
3. manutenção de dificuldade e distribuição por disciplina;
4. explicação de questões;
5. correção de redação;
6. detecção de erros gramaticais;
7. qualidade e consistência de feedback;
8. recomendações de livros/materiais;
9. seguimento de contexto pedagógico;
10. saída estruturada/JSON;
11. resistência a prompt injection;
12. custo;
13. latência;
14. estabilidade/erro de API.

### Critério de seleção

A decisão deve ponderar **qualidade + consistência + segurança + custo + latência**, com maior peso para correção de redação e geração de simulados.

Nenhum modelo entra em produção apenas porque venceu um benchmark genérico.

## 6. Simulados — requisitos de qualidade

A IA deve conseguir:

- analisar provas anteriores fornecidas ao sistema;
- identificar padrões de conteúdo e dificuldade;
- gerar questões novas;
- evitar copiar/parafrasear excessivamente questões anteriores;
- respeitar edital, disciplina e dificuldade solicitados;
- produzir alternativas plausíveis;
- fornecer explicação e gabarito em formato controlado;
- evitar repetir conceitos recentemente usados quando a política de diversidade exigir.

O servidor deve controlar filtros, composição, deduplicação e regras do produto. O modelo não é autoridade sobre permissões.

## 7. Oficina de Redação — avaliação por múltiplos modelos

A avaliação pode utilizar **mais de um modelo**, mas não como dependência obrigatória de toda redação.

Política inicial:

- avaliação normal → modelo principal;
- avaliação de maior criticidade ou amostra de qualidade → dois avaliadores;
- divergência acima do limiar definido → reavaliação controlada ou terceiro avaliador, se economicamente justificável;
- indisponibilidade → fallback autorizado;
- nenhum resultado é aceito apenas porque um modelo respondeu.

O motor de consenso deve comparar notas e justificativas por competência. O critério de consenso deve ser determinístico e documentado; não delegar a decisão final de segurança/estado apenas a outro prompt.

## 8. Cinco competências

Avaliar:

1. Adequação ao Tema e Gênero Textual;
2. Domínio da Norma Culta da Língua;
3. Estruturação dos Parágrafos e Coesão;
4. Seleção e Defesa de Argumentos;
5. Proposta de Conclusão / Solução.

Cada competência deve ter nota + justificativa/feedback. A nota total deve ser derivada das competências conforme regra do produto.

Não chamar critérios de uma banca de “oficiais” sem fonte/documentação correspondente.

## 9. Validação da avaliação de redação

Nunca persistir cegamente a saída do modelo.

Validar schema/JSON, cinco competências, tipos, limites das notas, coerência da nota total e conteúdo esperado.

Para o benchmark, comparar as notas das IAs com avaliações humanas quando houver corpus apropriado. Medir não só média de nota, mas também consistência e tipos de erro.

Saída inválida não pode virar `evaluated`; deve entrar em `error` ou retry controlado.

## 10. Evolução pedagógica e incentivo

O Bravura deve armazenar dados estruturados das tentativas, por exemplo:

- notas;
- notas por competência;
- erros identificados;
- dificuldades recorrentes;
- melhorias observadas;
- objetivos/recomendações anteriores.

A mensagem de incentivo deve ser **gerada a partir desses dados**, e não de uma biblioteca de frases prontas.

### Regras obrigatórias

- incentivo não pode contradizer a avaliação;
- nota baixa deve ser comunicada com honestidade;
- erros relevantes devem ser apontados claramente;
- elogio deve estar ligado a uma evidência real;
- evolução só pode ser afirmada quando existir comparação válida;
- evitar repetição de mensagens;
- não usar elogios automáticos ou motivação vazia;
- não comparar o aluno com outros alunos.

## 11. IA como tutor

A IA Assistente pode:

- explicar conteúdos;
- responder dúvidas;
- corrigir e explicar gramática;
- propor exercícios direcionados a erros recorrentes;
- recomendar livros e materiais;
- ajudar o aluno a interpretar sua evolução.

Recomendações de livros/materiais devem, quando apresentadas como recomendação confiável do produto, vir de fontes/catálogo controlado ou ser explicitamente apresentadas como sugestão do modelo, sem inventar obras, autores ou referências.

## 12. Memória pedagógica

O Bravura guarda o estado pedagógico; o modelo interpreta esse estado.

Não depender de memória implícita do provedor para manter histórico acadêmico. O contexto enviado deve ser mínimo e relevante para a tarefa.

## 13. IA — fluxo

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
selecionar política/modelo
 ↓
chamar IA no servidor
 ↓
validar saída quando estruturada
 ↓
stream/persistência conforme tarefa
```

Não confiar no cliente para `user_id`, plano, limite, consumo ou permissões.

## 14. Streaming

- autenticação e limites antes da chamada;
- resposta progressiva;
- tratar interrupção/timeout;
- não marcar resposta parcial como concluída sem confirmação adequada;
- consumo oficial registrado no lado confiável;
- erro do provedor não pode virar resposta válida.

## 15. Consumo e rate limiting

O servidor deve ser a fonte de verdade para:

- plano/limite aplicável;
- consumo acumulado;
- período;
- bloqueio por limite.

O navegador não pode aumentar limite, zerar consumo, escolher plano premium ou informar tokens artificialmente.

Se billing ainda não existir, usar a estrutura de planos existente sem implementar Stripe neste bloco.

## 16. Histórico e contexto

`ai_conversations` permanece associado ao usuário e protegido por RLS.

Contextos permitidos incluem aula, disciplina, questão, concurso, redação e conversa atual. O servidor deve validar que o recurso/contexto pertence ao usuário e pode ser usado.

Princípio: mínimo necessário. Não enviar ao modelo dados privados irrelevantes.

## 17. Prompt injection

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

## 18. Oficina de Redação — dados

Usar `essays` conforme arquitetura atual:

`user_id`, `target_exam`, `theme`, `student_text`, `ai_evaluation`, `total_score`, `status`, `submitted_at`, `evaluated_at`.

Se houver alteração de schema, criar migration própria e documentada.

## 19. Fluxo da redação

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
consenso/regras de avaliação quando aplicável
 ↓
persistir resultado
 ↓
evaluated
```

Falha de IA/infra: `error`, mensagem clara e nenhuma nota falsa.

## 20. Privacidade/RLS

Revisar especialmente `essays`, `ai_conversations` e qualquer tabela nova.

Garantir isolamento por usuário, inclusive quando IDs forem adulterados.

Funções `SECURITY DEFINER` devem validar `auth.uid()`, restringir parâmetros e definir `search_path` seguro.

Não colocar redações, API keys ou dados privados desnecessários em logs.

## 21. Concorrência/idempotência

Controlar:
- duas avaliações simultâneas da mesma redação;
- retries duplicando consumo;
- mensagens duplicadas;
- transições de status fora de ordem.

Refresh, perda de conexão e retry devem ter comportamento definido.

## 22. Falhas

- IA indisponível → erro explícito;
- timeout → estado coerente + retry seguro;
- stream interrompido → não fingir conclusão;
- output inválido → não persistir como avaliado;
- banco indisponível → não declarar persistência bem-sucedida;
- limite atingido → bloquear conforme regra real.

Sem fallback fake para contornar regras reais.

## 23. Skills

Obrigatórias para validação do Bloco 4:

- `supabase-official`;
- `react-nextjs-best-practices`;
- `security-review`;
- `systematic-debugging`.

`postgresql-supabase-best-practices` torna-se obrigatória se houver alteração de schema, migration, RLS, policy, trigger, função ou persistência SQL.

## 24. Critérios de aceite — IA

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
- [ ] provedor/modelo pode ser trocado sem reescrever a aplicação.

## 25. Critérios de aceite — Redação

- [ ] criação autenticada.
- [ ] validação de entrada.
- [ ] estados corretos.
- [ ] cinco competências avaliadas.
- [ ] saída da IA validada.
- [ ] nota total coerente.
- [ ] histórico funcional.
- [ ] evolução por competência calculável.
- [ ] incentivo contextual e não baseado em frases prontas.
- [ ] RLS validado.
- [ ] retry não duplica avaliação oficial.
- [ ] falha não gera nota falsa.
- [ ] múltiplos avaliadores funcionam quando a política exigir.

## 26. Testes de segurança obrigatórios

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

## 27. Regressão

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

## 28. Documentação

Após implementação, atualizar:

`docs/VALIDACOES/RELATORIO_EXECUCAO_BLOCO_04.md`

Registrar implementação, arquivos/migrations, APIs/RPCs, skills, evidências, problemas, correções, testes, critérios de aceite, pendências e divergências do plano.

O benchmark de modelos também deve ser documentado antes da seleção definitiva dos modelos de produção.

## 29. Fechamento

```text
Benchmark/decisões de IA
 ↓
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

## 30. Gate de aprovação

Este documento **não autoriza implementação automaticamente**.

Depois da revisão deste plano, o responsável pelo projeto poderá aprová-lo com:

> 🟢 **PLANO DO BLOCO 4 APROVADO PARA EXECUÇÃO**

Somente então o Antigravity deve iniciar a implementação.