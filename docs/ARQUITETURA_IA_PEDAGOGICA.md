# 🧠 Arquitetura da IA Pedagógica — Bravura Militar

**Status:** 🟡 Proposta arquitetural complementar — deve ser incorporada à arquitetura canônica após revisão.

## 1. Princípio

A IA do Bravura não é apenas uma tela de chat. Ela funciona como uma camada pedagógica transversal sobre cursos, aulas, exercícios, simulados, redação e histórico de aprendizagem.

O estado pedagógico pertence ao Bravura. O modelo de IA interpreta esse estado e produz explicações, feedback e conteúdo dentro das regras do produto.

## 2. Onde a IA atua

```text
CURSO
  ↓
MÓDULO
  ↓
AULA
  ├─ IA contextual (opcional)
  ├─ checkpoints de recuperação
  ├─ exercícios
  └─ diagnóstico final
          ↓
   PERFIL PEDAGÓGICO
          ↓
   PRÓXIMA AÇÃO DE ESTUDO
          ↓
      TUTOR IA
```

### Durante a aula

A IA deve estar disponível sem interromper excessivamente o fluxo. O aluno pode perguntar sobre o conteúdo atual e receber explicação contextualizada usando curso, módulo, aula e conceito relevantes.

Checkpoints podem aparecer em pontos pedagógicos definidos pelo conteúdo. Questões essenciais podem ser autoradas e controladas pelo curso; a IA não precisa gerar tudo dinamicamente.

### Final da aula

Aplicar um diagnóstico curto, quando previsto pelo conteúdo. Registrar o desempenho por conceito/tópico e identificar possíveis lacunas.

Concluir uma aula não significa automaticamente dominar o assunto.

### Depois da aula

O tutor pode revisar dúvidas, explicar erros, propor exercícios direcionados e recomendar revisão de aulas/conceitos anteriores.

### Simulados

O sistema analisa desempenho por disciplina e tópico, identifica erros recorrentes e usa regras pedagógicas para selecionar a próxima ação. A IA pode explicar o erro e gerar/priorizar atividades dentro dos limites autorizados.

### Redação

A Oficina de Redação usa avaliação estruturada, histórico por competência e, quando a política exigir, múltiplos avaliadores com consenso determinístico. O incentivo deve ser contextual e baseado em evidências reais de evolução.

## 3. Fluxo de decisão pedagógica

A IA não deve ser a autoridade única para definir o percurso do aluno.

```text
Dados do aluno
     ↓
Métricas/regras pedagógicas
     ↓
Próxima melhor ação
     ↓
IA personaliza explicação, exercício ou feedback
```

Isso reduz dependência do comportamento imprevisível de um LLM e permite trocar provedores sem perder o histórico.

## 4. Perfil pedagógico

O estado estruturado pode incluir:

- progresso em aulas;
- respostas em checkpoints e exercícios;
- acertos/erros por disciplina e tópico;
- erros recorrentes;
- desempenho em simulados;
- notas e competências de redação;
- melhorias comprovadas;
- objetivos e recomendações anteriores.

A memória acadêmica não deve depender de memória implícita do provedor.

## 5. IA contextual

Toda chamada deve receber somente o contexto necessário para a tarefa, por exemplo:

```text
usuário autenticado
+ curso atual
+ módulo/aula atual
+ conceito ou questão atual
+ estado pedagógico relevante
+ regras do produto
+ mensagem do aluno
```

O servidor valida a propriedade dos recursos antes de montar o contexto.

## 6. Arquitetura de provedores

```text
Frontend
   ↓
AI Gateway / AI Service
   ↓
política por tarefa
   ├─ modelo principal
   ├─ modelo secundário
   └─ fallback autorizado
```

A aplicação não deve depender diretamente de um fornecedor. A seleção dos modelos de produção depende de benchmark específico do Bravura.

Na V1, usar no máximo 2–3 modelos/provedores ativos. Os demais podem ser avaliados no benchmark sem virar dependência operacional.

## 7. Tarefas e política de modelo

Exemplos de capacidades:

- `chat`
- `answerQuestion`
- `explainMistake`
- `generateExercise`
- `generateExam`
- `evaluateEssay`
- `analyzeProgress`
- `recommendStudyAction`

A política escolhe modelo considerando qualidade, consistência, criticidade, custo, latência e disponibilidade.

## 8. Benchmark obrigatório

Candidatos definidos para investigação: GPT/Luna, Gemini, Claude, DeepSeek, Qwen, Kimi e Grok.

Avaliar especialmente:

1. geração de simulados baseada em provas anteriores;
2. novidade e não repetição;
3. controle de dificuldade;
4. explicação de questões;
5. correção de redação;
6. gramática;
7. qualidade e consistência do feedback;
8. recomendações de livros/materiais;
9. manutenção de contexto pedagógico;
10. saída estruturada;
11. resistência a prompt injection;
12. custo, latência e estabilidade.

## 9. Regras para incentivo

O sistema não deve usar elogios automáticos ou uma biblioteca fixa de frases motivacionais.

Regras:

- nota baixa deve ser comunicada com honestidade;
- erros relevantes devem ser apontados;
- elogio precisa ter evidência;
- evolução só pode ser afirmada quando houver comparação válida;
- evitar repetição de mensagens;
- não comparar o aluno com outros alunos;
- incentivo nunca pode contradizer a avaliação.

Exemplo: se a competência de coesão subiu de forma comprovada, destacar essa evolução. Se a nota caiu, reconhecer a queda e indicar o principal ponto de trabalho.

## 10. Segurança

- nenhuma API key no navegador;
- controles de plano e consumo fora do prompt;
- RLS e autorização no servidor/banco;
- separação entre instruções, regras, contexto e mensagem do usuário;
- validação de schema para saídas estruturadas;
- prompt injection não pode alterar permissões;
- retries idempotentes;
- logs sem segredos ou dados privados desnecessários.

## 11. Critério de sucesso

A IA do Bravura deve fazer o aluno sentir que existe um tutor que conhece seu contexto **sem transformar o LLM em autoridade sobre o produto**.

O sistema deve conseguir responder:

> Onde o aluno está? O que ele acabou de aprender? Onde errou? O que já melhorou? Qual é a próxima atividade mais útil? Por que ela foi escolhida?

Essas respostas devem ser derivadas do estado e das regras pedagógicas do Bravura, com a IA responsável principalmente pela interação inteligente e personalizada.

## 12. Relação com o Bloco 4

Este documento complementa `docs/PLANOS/BLOCO_04_PLANO_EXECUTIVO.md` e deve orientar a implementação da IA Assistente e da Oficina de Redação.

Antes de alterar contratos estruturais ou o `ARCHITECTURE.md` canônico, revisar esta proposta e registrar a aprovação conforme `docs/GOVERNANCA.md`.
