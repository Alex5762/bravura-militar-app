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

## 8. Mapa de habilidades e pré-requisitos

O curso não deve ser modelado apenas como uma sequência linear de aulas. Por trás da sequência visível deve existir um mapa de habilidades/conceitos que registre relações de pré-requisito quando elas forem pedagogicamente relevantes.

```text
CURSO
  ↓
MÓDULO
  ↓
MAPA DE HABILIDADES
  ├─ Habilidade A
  ├─ Habilidade B
  └─ Habilidade C
          │
     pré-requisitos
          ↓
    ESTADO DO ALUNO
```

O mapa permite identificar situações como:

> “O aluno está tendo dificuldade em Funções porque ainda não consolidou Equações.”

A V1 deve começar com relações explícitas e simples de pré-requisito. Modelos matemáticos mais sofisticados de Knowledge Tracing podem ser introduzidos posteriormente, caso dados reais justifiquem a complexidade.

## 9. Estado de domínio

O domínio de uma habilidade não deve ser tratado exclusivamente como uma porcentagem de acertos.

Estados visíveis ao aluno:

- ⚪ **Não avaliado** — evidência insuficiente;
- 🔴 **Precisa reforçar** — dificuldade importante;
- 🟡 **Em desenvolvimento** — compreensão presente, mas ainda inconsistente;
- 🟢 **Consolidado** — compreensão e aplicação demonstradas de forma consistente.

Internamente, o sistema pode considerar:

- compreensão;
- aplicação;
- consistência;
- dificuldade das questões;
- recência;
- evolução;
- relações de pré-requisito.

Uma única resposta correta não deve transformar automaticamente uma habilidade em consolidada.

## 10. Motor de Adaptação Pedagógica

O Motor de Adaptação Pedagógica transforma evidências em uma próxima ação. Ele não deve depender de um LLM para executar regras básicas.

```text
                 PERFIL DO ALUNO
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
       Domínio      Histórico    Objetivo
          │            │            │
          └────────────┼────────────┘
                       ▼
             MOTOR PEDAGÓGICO
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
       Revisar      Praticar     Avançar
          │            │            │
          └────────────┼────────────┘
                       ▼
                     IA
              (quando necessário)
```

O motor pode considerar também recência, dificuldade, tempo disponível, contexto da prova e pré-requisitos.

### Regras de progressão

- 🔴 **Precisa reforçar:** recomendar reforço; bloquear avanço somente quando o conceito for pré-requisito crítico e a regra pedagógica assim determinar.
- 🟡 **Em desenvolvimento:** permitir avanço quando apropriado, mantendo o conceito em reforço futuro.
- 🟢 **Consolidado:** permitir avanço e programar revisão posterior quando necessário.

Esses limites devem ser definidos e validados pedagogicamente antes da implementação definitiva.

## 11. Banco central de questões

O banco de questões é uma infraestrutura compartilhada pela plataforma, não um recurso pertencente a um único curso.

```text
                    BANCO CENTRAL
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
       Curso A        Curso B        Curso C
          │              │              │
      disciplina      disciplina      disciplina
          │              │              │
       módulo          módulo          módulo
```

Cada questão deve carregar contexto suficiente para seleção segura, por exemplo:

- curso;
- disciplina;
- módulo;
- habilidade/conceito;
- subassunto;
- dificuldade;
- competência cognitiva, quando aplicável;
- origem;
- status de validação;
- histórico de utilização.

O banco é central, mas o contexto pedagógico de cada questão permanece separado. Um aluno que estuda múltiplos cursos não deve ter conteúdos misturados.

## 12. Simulados por módulo e seleção adaptativa

Cada módulo pode possuir um simulado próprio. A personalização deve priorizar seleção inteligente de questões existentes, e não geração de um simulado novo por aluno.

```text
AULAS
 ↓
CHECKPOINTS
 ↓
FINAL DO MÓDULO
 ↓
MOTOR DE SELEÇÃO
 ↓
BANCO DE QUESTÕES
 ↓
SIMULADO
 ↓
ANÁLISE DE DESEMPENHO
 ↓
REFORÇO OU AVANÇO
```

O motor deve considerar, quando aplicável:

- cobertura do módulo;
- habilidades prioritárias;
- domínio atual;
- dificuldade;
- questões já respondidas;
- variedade;
- objetivo da avaliação;
- balanceamento de conteúdo.

A mesma infraestrutura pode atender simulados de diferentes cursos.

### Regra de custo

**Personalização não deve depender de geração de IA.**

O sistema deve conseguir montar simulados personalizados usando questões existentes, sem consumo de tokens. A IA é complementar e pode ser acionada quando houver necessidade real de gerar novas questões, criar variações ou cobrir lacunas do banco.

## 13. Geração e curadoria de questões

A geração por IA é um pipeline separado do simulado do aluno.

```text
PROVAS ANTERIORES / CONTEÚDO
             ↓
      GERAÇÃO OU CURADORIA
             ↓
          VALIDAÇÃO
             ↓
       BANCO DE QUESTÕES
             ↓
        MOTOR DE SELEÇÃO
             ↓
          SIMULADO
```

A IA pode ser usada para:

- ampliar o banco;
- preencher lacunas de cobertura;
- criar variações quando necessário;
- produzir questões inspiradas em padrões de cobrança;
- auxiliar classificação e metadados.

Questão gerada **não deve entrar automaticamente em produção**. Deve existir validação antes de disponibilização.

### Uso de provas anteriores

Provas anteriores são referências para compreender conteúdos, habilidades, distribuição, dificuldade e estilo de cobrança. Não devem ser tratadas como previsão da próxima prova nem copiadas mecanicamente.

O sistema deve registrar questões já utilizadas para reduzir repetição desnecessária.

## 14. Múltiplos cursos por aluno

O aluno pode estudar dois ou mais cursos simultaneamente.

O perfil deve separar o contexto de cada curso:

```text
ALUNO
│
├── Curso A
│   ├── disciplinas
│   ├── habilidades
│   └── domínio
│
├── Curso B
│   ├── disciplinas
│   ├── habilidades
│   └── domínio
│
└── Curso C
    ├── disciplinas
    ├── habilidades
    └── domínio
```

Pode existir histórico transversal quando dois cursos compartilham uma habilidade, mas o sistema não deve misturar automaticamente conteúdos, objetivos ou métricas específicas de provas diferentes.

## 15. Banco e seleção de temas de redação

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

## 16. Oficina de Redação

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

### Quota de redações

A quantidade de redações avaliadas por IA deve ser limitada conforme o plano do aluno. Isso controla custo e mantém previsibilidade de consumo.

## 17. Papel da IA no estudo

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

## 18. Arquitetura de provedores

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

## 19. Tarefas e política de modelo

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

## 20. Benchmark obrigatório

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

## 21. Regras para incentivo

O sistema não deve usar elogios automáticos ou uma biblioteca fixa de frases motivacionais.

Regras:

- nota baixa deve ser comunicada com honestidade;
- erros relevantes devem ser apontados;
- elogio precisa ter evidência;
- evolução só pode ser afirmada quando houver comparação válida;
- evitar repetição de mensagens;
- não comparar o aluno com outros alunos;
- incentivo nunca pode contradizer a avaliação.

## 22. Segurança

- nenhuma API key no navegador;
- controles de plano e consumo fora do prompt;
- RLS e autorização no servidor/banco;
- separação entre instruções, regras, contexto e mensagem do usuário;
- validação de schema para saídas estruturadas;
- prompt injection não pode alterar permissões;
- retries idempotentes;
- logs sem segredos ou dados privados desnecessários.

## 23. Referências técnicas pesquisadas

Estas referências foram usadas como **inspiração arquitetural e técnica**, não como componentes a serem copiados diretamente para o produto.

- **OATutor / OATutor-SUNY** — tutor inteligente com Knowledge Tracing, componentes de conhecimento, banco de problemas e seleção adaptativa.
- **OATutor Question Generation** — referência para separar geração de questões do fluxo normal de seleção/aplicação.
- **HPIT Services** — referência de separação entre gerenciamento do aluno, habilidades, Knowledge Tracing, seleção de problemas e tutor.
- **adaptivetesting** — referência para Computerized Adaptive Testing, IRT, estimativa de habilidade e seleção de itens.
- **Edutive Open Learning Toolkit** — referência para estruturação/validação de bancos de questões e metadados.
- **Adaptive LLM Tutor** — referência para separar LLM, RAG, Knowledge Tracing e construção de prompts.
- **Student Simulator** — referência para habilidades, pré-requisitos, dificuldade, prática e esquecimento.
- **Moodle Adaptive Quiz** — referência de aplicação prática de seleção adaptativa baseada em desempenho.

### Síntese das referências

O padrão que aparece repetidamente é:

```text
ALUNO
  ↓
DADOS DE ESTUDO
  ↓
MODELO DO ALUNO
  ↓
HABILIDADES / DOMÍNIO
  ↓
SELEÇÃO ADAPTATIVA
  ↓
QUESTÃO / ATIVIDADE
  ↓
RESPOSTA
  ↓
NOVA EVIDÊNCIA
  ↺
```

A principal conclusão para o Bravura é que **adaptação não precisa significar geração contínua por IA**. Um banco bem estruturado + estado do aluno + motor de seleção pode fornecer personalização com muito menor custo operacional.

## 24. Critério de sucesso

A IA do Bravura deve fazer o aluno sentir que existe um tutor que conhece seu contexto **sem transformar o LLM em autoridade sobre o produto**.

O sistema deve conseguir responder:

> Onde o aluno está? O que ele acabou de aprender? Onde errou? O que já melhorou? Qual é a próxima atividade mais útil? Por que ela foi escolhida?

Essas respostas devem ser derivadas do estado e das regras pedagógicas do Bravura, com a IA responsável principalmente pela interação inteligente e personalizada.

## 25. Relação com o Bloco 4

Este documento complementa `docs/PLANOS/BLOCO_04_PLANO_EXECUTIVO.md` e deve orientar a implementação da IA Assistente, do banco/seleção de questões e da Oficina de Redação.

Antes de alterar contratos estruturais ou o `ARCHITECTURE.md` canônico, revisar esta proposta e registrar a aprovação conforme `docs/GOVERNANCA.md`.
