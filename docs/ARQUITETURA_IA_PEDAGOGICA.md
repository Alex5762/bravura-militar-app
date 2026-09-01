# 🧠 Arquitetura da IA Pedagógica — Bravura Militar

**Status:** 🟡 Proposta arquitetural complementar — deve ser incorporada à arquitetura canônica após revisão.

## 1. Princípio

A IA do Bravura não é apenas uma tela de chat. Ela funciona como uma camada pedagógica transversal sobre cursos, aulas, exercícios, simulados, redação e histórico de aprendizagem.

O estado pedagógico pertence ao Bravura. O modelo de IA interpreta esse estado e produz explicações, feedback e conteúdo dentro das regras do produto.

**Princípio central:** o objetivo da IA é fazer o aluno entender, não demonstrar conhecimento técnico. Clareza vem antes de tecnicidade.

## 2. Onde a IA atua

```text
CURSO
  ↓
MÓDULO
  ↓
AULA
  ├─ conteúdo
  ├─ IA contextual (opcional)
  ├─ checkpoints em pontos pedagogicamente relevantes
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

A IA deve adaptar a complexidade da explicação ao nível demonstrado pelo aluno. Pode usar linguagem simples, exemplos, analogias e retomada de pré-requisitos quando necessário.

**Regra:** uma dúvida básica nunca deve ser tratada com julgamento ou vergonha. O aluno deve poder admitir que não entendeu e pedir uma explicação mais simples.

### Checkpoints

Checkpoints não são perguntas aleatórias nem uma quantidade fixa por aula. Eles devem existir quando houver algo importante para verificar.

A definição considera:

- objetivo de aprendizagem;
- conceito essencial;
- pré-requisito;
- importância do conteúdo;
- dificuldade;
- erros ou confusões comuns;
- necessidade de aplicação prática;
- relevância para a prova/edital.

Aula introdutória pode ter poucos checkpoints; uma aula conceitualmente crítica pode ter mais. Uma aula não precisa ter checkpoint apenas para cumprir uma meta de quantidade.

O conteúdo e o desenho pedagógico determinam **o que importa e quando verificar**. A IA pode ajudar a gerar/adaptar perguntas e feedback dentro dessas regras, mas não deve decidir sozinha a estrutura pedagógica.

### Final da aula

Aplicar um diagnóstico curto, quando previsto pelo conteúdo. Registrar o desempenho por conceito/tópico e identificar possíveis lacunas.

Concluir uma aula não significa automaticamente dominar o assunto.

### Depois da aula

O tutor pode revisar dúvidas, explicar erros, propor exercícios direcionados e recomendar revisão de aulas/conceitos anteriores.

## 3. Anatomia pedagógica da aula

Cada aula deve possuir uma estrutura pedagógica explícita, sem obrigar todas as aulas a terem exatamente o mesmo formato.

```text
AULA
│
├── Objetivo de aprendizagem
├── Conceitos essenciais
├── Pré-requisitos
├── Conteúdo
├── Exemplos
├── Pontos importantes
├── Pontos de verificação
├── Exercícios
└── Diagnóstico final
```

### Contrato pedagógico da aula

A estrutura da aula deve registrar, quando aplicável:

- objetivo de aprendizagem;
- conceitos essenciais;
- pré-requisitos;
- importância para o edital;
- dificuldade esperada;
- relação com provas anteriores;
- erros/misconcepções comuns;
- pontos onde a compreensão deve ser verificada;
- critério de domínio.

Exemplo conceitual:

```text
AULA — Função afim

Objetivo:
→ interpretar f(x) = ax + b

Conceitos essenciais:
→ coeficiente angular
→ coeficiente linear
→ interpretação gráfica

Pré-requisito:
→ operações algébricas

Importância:
→ alta

Pontos de verificação:
→ identificação dos coeficientes
→ interpretação

Diagnóstico:
→ questões de conceito + aplicação
```

## 4. Fluxo de decisão pedagógica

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

## 5. Perfil pedagógico

O estado estruturado pode incluir:

- progresso em aulas;
- respostas em checkpoints e exercícios;
- acertos/erros por disciplina e tópico;
- erros recorrentes;
- desempenho em simulados;
- notas e competências de redação;
- melhorias comprovadas;
- objetivos e recomendações anteriores;
- exposição a diferentes categorias de temas de redação.

A memória acadêmica não deve depender de memória implícita do provedor.

## 6. Princípio do erro seguro

O Bravura deve comunicar explicitamente ao aluno que **ele pode errar durante o estudo**.

> **Aqui você pode errar.**
>
> Não tenha vergonha de errar uma questão, mesmo que ela pareça fácil. É para isso que você está estudando.
>
> Aqui, você pode errar, perguntar de novo, pedir uma explicação mais simples, voltar um passo e tentar novamente. O erro mostra onde ainda precisamos trabalhar.
>
> É muito melhor descobrir agora que você não entendeu alguma coisa do que descobrir isso no dia da prova.

Esse princípio deve aparecer na experiência do produto e também no comportamento do Tutor.

### O erro é permitido; a acomodação não é o objetivo

```text
ERRAR
  ↓
ENTENDER POR QUE ERROU
  ↓
TENTAR NOVAMENTE
  ↓
CORRIGIR
  ↓
PRATICAR
  ↓
DOMINAR
```

O sistema não deve normalizar o erro como resultado final. Deve transformar o erro em oportunidade de aprendizagem e recuperação.

## 7. Clareza antes de tecnicidade

A IA deve começar pelo nível necessário para o aluno compreender.

```text
Explicação adequada ao nível
        ↓
Se não compreender
        ↓
Explicação mais simples
        ↓
Exemplo concreto
        ↓
Analogia / retomada de pré-requisito
```

A IA não deve presumir conhecimento prévio que o aluno não demonstrou ter.

Ela também não deve tratar perguntas muito básicas como algo óbvio, ridículo ou vergonhoso.

**Regra:** se o aluno não entende, a responsabilidade do sistema é tentar outra forma de explicar antes de simplesmente repetir a mesma definição.

## 8. IA contextual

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

## 9. Simulados por módulo

Cada módulo deve possuir um simulado próprio ao final de sua sequência de aprendizagem.

```text
AULAS
 ↓
CHECKPOINTS
 ↓
FINAL DO MÓDULO
 ↓
SIMULADO DO MÓDULO
 ↓
ANÁLISE DE DESEMPENHO
 ↓
REFORÇO OU AVANÇO
```

O simulado deve medir domínio dos conteúdos daquele módulo e alimentar o perfil pedagógico.

Também deve existir a possibilidade de simulados gerais, combinando diferentes módulos, quando essa etapa fizer sentido para a preparação.

## 10. Banco e seleção de temas de redação

O aluno não escolhe livremente o tema da redação como regra principal da Oficina. O objetivo é prepará-lo para conseguir escrever sobre temas variados, inclusive aqueles que não escolheria espontaneamente.

O banco de temas pode utilizar:

- temas de provas recentes;
- temas de provas anteriores;
- categorias e assuntos relevantes;
- temas inéditos ou curados para ampliar cobertura.

Temas recentes são candidatos importantes, mas não devem ser tratados como previsão da próxima prova.

```text
BANCO DE TEMAS
      ↓
RELEVÂNCIA + COBERTURA + HISTÓRICO DO ALUNO
      ↓
SELEÇÃO PEDAGÓGICA
      ↓
TEMA DO TREINO
```

O sistema deve acompanhar quais categorias de temas o aluno já enfrentou para evitar uma preparação estreita.

## 11. Oficina de Redação

A Oficina de Redação começa após a conclusão da matéria de Português, conforme a regra pedagógica atual do produto.

```text
PORTUGUÊS FINALIZADO
        ↓
OFICINA DE REDAÇÃO
        ↓
TEMA SELECIONADO PELO SISTEMA
        ↓
ALUNO ESCREVE
        ↓
AVALIAÇÃO ESTRUTURADA
        ↓
EVOLUÇÃO HISTÓRICA
        ↓
PRÓXIMO TREINO
```

A avaliação deve usar histórico por competência e, quando a política exigir, múltiplos avaliadores com consenso estruturado.

O incentivo deve ser contextual e baseado em evidências reais de evolução.

### Quota de redações

A quantidade de redações avaliadas por IA deve ser limitada conforme o plano do aluno. Isso controla custo e mantém previsibilidade de consumo.

```text
PLANO
├── redações/mês
├── simulados/mês
├── uso do Tutor
└── recursos avançados
```

A quota deve ser apresentada ao usuário de forma transparente. O aluno não precisa conhecer o número de tokens consumidos internamente.

## 12. Papel da IA no estudo

A IA pode:

- explicar;
- reformular;
- dar pistas;
- fazer perguntas;
- explicar erros;
- adaptar exemplos;
- gerar exercícios quando permitido;
- analisar progresso;
- auxiliar na recomendação da próxima ação.

O curso precisa continuar sendo funcional mesmo que o aluno nunca abra o chat.

**A IA é uma camada de suporte, não o requisito para aprender.**

## 13. Arquitetura de provedores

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

## 14. Tarefas e política de modelo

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

## 15. Benchmark obrigatório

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

## 16. Regras para incentivo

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

## 17. Segurança

- nenhuma API key no navegador;
- controles de plano e consumo fora do prompt;
- RLS e autorização no servidor/banco;
- separação entre instruções, regras, contexto e mensagem do usuário;
- validação de schema para saídas estruturadas;
- prompt injection não pode alterar permissões;
- retries idempotentes;
- logs sem segredos ou dados privados desnecessários.

## 18. Critério de sucesso

A IA do Bravura deve fazer o aluno sentir que existe um tutor que conhece seu contexto **sem transformar o LLM em autoridade sobre o produto**.

O sistema deve conseguir responder:

> Onde o aluno está? O que ele acabou de aprender? Onde errou? O que já melhorou? Qual é a próxima atividade mais útil? Por que ela foi escolhida?

Essas respostas devem ser derivadas do estado e das regras pedagógicas do Bravura, com a IA responsável principalmente pela interação inteligente e personalizada.

## 19. Relação com o Bloco 4

Este documento complementa `docs/PLANOS/BLOCO_04_PLANO_EXECUTIVO.md` e deve orientar a implementação da IA Assistente e da Oficina de Redação.

Antes de alterar contratos estruturais ou o `ARCHITECTURE.md` canônico, revisar esta proposta e registrar a aprovação conforme `docs/GOVERNANCA.md`.
