# 🧠 Bravura Militar — Pedagogia, Aprendizagem e Intervenção da IA

> Documento de referência pedagógica consolidado a partir das discussões e pesquisas realizadas durante a definição do modelo educacional do Bravura Militar.
>
> **Status:** proposta consolidada para validação posterior.
>
> **Objetivo:** definir princípios para que a plataforma use IA para apoiar a aprendizagem sem transformar o aluno em dependente da IA, sem interromper desnecessariamente o estudo e sem confundir erro, acerto ou escrita com domínio absoluto.

---

## 1. Princípio central

O Bravura não deve ser apenas uma plataforma que entrega conteúdo ou um chatbot que responde perguntas.

O objetivo é criar um ambiente no qual o aluno:

```text
APRENDE
  ↓
TENTA
  ↓
ERra / ACERTA
  ↓
RECEBE FEEDBACK
  ↓
CORRIGE / CONSOLIDA
  ↓
REVÊ
  ↓
AVANÇA
```

A IA funciona como **camada de acompanhamento e assistência pedagógica**, e não como substituta da tentativa do aluno.

---

## 2. Aprendizagem ativa

As decisões pedagógicas devem privilegiar atividades que façam o aluno recuperar, manipular e aplicar o conhecimento, em vez de depender apenas de releitura ou consumo passivo de conteúdo.

Práticas relevantes para o produto:

- questões e testes de recuperação;
- resolução de problemas;
- aplicação em situações diferentes;
- revisão distribuída ao longo do tempo;
- explicações e dicas graduais quando úteis;
- escrita curta com as próprias palavras apenas quando tiver função diagnóstica clara.

### Regra

> **O aluno deve interagir com o conhecimento, não apenas olhar para ele.**

---

## 3. A escrita não é uma obrigação universal

Escrever com as próprias palavras pode ser útil para verificar compreensão e estimular elaboração do conhecimento, mas não deve ser transformado em uma tarefa obrigatória ao final de toda aula.

### O recurso “Explique com suas palavras”

Quando utilizado, seu objetivo é:

- verificar se o aluno compreendeu um conceito;
- identificar uma possível confusão conceitual;
- fornecer uma evidência complementar para o diagnóstico;
- orientar a próxima intervenção da IA.

Não é:

- avaliação de redação;
- avaliação de gramática;
- produção de texto longo;
- obrigação em toda aula;
- substituto de exercícios práticos.

### Preferência de intervenção

Sempre que uma pergunta curta ou uma pequena questão prática conseguir verificar o mesmo conceito, deve-se preferir a alternativa de menor esforço para o aluno.

```text
Pergunta curta
      ↓
Questão prática
      ↓
Resolução com raciocínio
      ↓
Explicação com próprias palavras
```

A ordem acima é uma orientação, não uma regra rígida.

---

## 4. O aluno deve tentar antes de receber a solução

A IA deve preservar o esforço produtivo do aluno.

Quando o aluno demonstra dificuldade, a resposta padrão não deve ser entregar imediatamente a solução completa.

Preferência:

```text
ALUNO TENTA
    ↓
DICA CURTA
    ↓
NOVA TENTATIVA
    ↓
DICA MAIS DIRECIONADA
    ↓
NOVA TENTATIVA
    ↓
EXPLICAÇÃO
    ↓
VERIFICAÇÃO
```

A solução completa pode ser apresentada quando for necessária, mas a IA deve evitar retirar do aluno a oportunidade de pensar.

---

## 5. Erro como evidência, não como sentença

Uma resposta errada não deve ser interpretada automaticamente como falta de domínio.

Da mesma forma, uma resposta correta não garante domínio.

```text
ERRO
 ≠
“o aluno não sabe”

ACERTO
 ≠
“o aluno domina”
```

O sistema deve considerar múltiplas evidências:

- histórico de respostas;
- quantidade de tentativas;
- dificuldade das questões;
- variedade de contextos;
- tempo gasto quando relevante;
- padrão de erros;
- consistência do desempenho;
- confiança estimada da conclusão.

O mapa do aluno deve representar uma **estimativa de domínio**, e não uma verdade absoluta.

---

## 6. A própria questão também precisa ser avaliada

Quando muitos alunos erram uma questão, isso pode significar dificuldade real, mas também pode indicar problema no item.

Possíveis causas:

- conteúdo difícil;
- habilidade ainda não consolidada;
- enunciado ambíguo ou mal formulado;
- distratores ruins;
- conteúdo mal ensinado;
- gabarito incorreto;
- contexto inadequado da questão.

Por isso, o banco de questões deve manter sinais de **saúde do item** e permitir revisão.

Conceitualmente:

```text
QUESTÃO
  ↓
ANÁLISE DO ITEM
  ├─ dificuldade
  ├─ discriminação
  ├─ distribuição das respostas
  ├─ comportamento dos distratores
  └─ consistência
  ↓
SAÚDE DO ITEM
```

O diagnóstico do aluno não deve depender cegamente de questões que ainda possuem baixa confiabilidade.

---

## 7. Quando a IA deve intervir

A IA deve ser proporcional à necessidade.

### 🟢 Nenhuma intervenção

Aluno está progredindo normalmente.

**Ação:** deixar continuar.

### 🟡 Pequena dificuldade

Há uma dúvida ou erro isolado.

**Ação:** dica curta ou pergunta orientadora, preferencialmente sem interromper o fluxo.

### 🟠 Padrão de dificuldade

Erros relacionados começam a aparecer repetidamente.

**Ação:** intervenção direcionada, possível explicação alternativa e nova verificação.

### 🔴 Dificuldade persistente

O aluno continua falhando após tentativas e ajuda gradual.

**Ação:** retornar ao conceito necessário, ensinar novamente por outra abordagem e verificar novamente antes de avançar.

### Regra de ouro

> **Não intervir apenas porque existe uma oportunidade de intervenção. Intervir quando a intervenção provavelmente acrescentará valor.**

---

## 8. A IA deve saber ficar quieta

O uso de IA pode aumentar a velocidade de obtenção de respostas, mas assistência excessiva pode reduzir a prática independente.

Por isso:

- não abrir explicações longas sem necessidade;
- não interromper o aluno a cada erro;
- não oferecer a solução antes da tentativa sem motivo;
- não transformar toda atividade em conversa com a IA;
- não criar dependência do chatbot para questões que o aluno consegue resolver sozinho.

> **Uma boa IA educacional não é aquela que fala mais. É aquela que sabe quando ficar quieta.**

---

## 9. Explicações devem se adaptar ao nível de compreensão

O conteúdo deve permanecer correto, mas a forma de explicação pode mudar.

Quando o aluno demonstra dificuldade com conceitos básicos, a IA deve poder:

- usar linguagem mais simples;
- reduzir a quantidade de informações por vez;
- usar exemplos concretos;
- decompor um problema em passos menores;
- trocar uma explicação abstrata por uma situação cotidiana;
- verificar cada etapa antes de avançar.

A simplicidade não significa infantilizar o aluno nem retirar precisão do conteúdo.

> **O objetivo é fazer o aluno entender, não demonstrar que a IA sabe explicar de forma sofisticada.**

---

## 10. Exemplo pedagógico: porcentagem

A plataforma deve favorecer compreensão antes de macetes.

O aluno deve compreender que o valor inteiro considerado corresponde a **100%**.

Exemplo:

```text
120 = 100%

10% de 120 = 12
1% de 120 = 1,2
0,1% de 120 = 0,12
```

A técnica prática criada no projeto e chamada informalmente de **“poder da vírgula”** pode ser ensinada como uma forma rápida de calcular determinadas porcentagens, mas não deve substituir a compreensão do significado de 100%, 10%, 1%, 0,1% etc.

A prática deve variar os números e contextos para impedir que o aluno apenas memorize um exemplo.

Exemplo:

```text
15% de desconto em 12.790

10% → 1.279
5%  → 639,50
15% → 1.918,50
```

A mesma habilidade deve ser praticada com diferentes valores, aumentos, descontos e outras situações.

---

## 11. A IA aconselha; o aluno decide como estudar

A plataforma pode recomendar técnicas de estudo quando houver evidência de que elas podem ajudar, mas não deve transformar uma técnica em obrigação universal.

Exemplos de aconselhamento:

- “Tente resolver sem olhar a fórmula.”
- “Quer testar se você realmente lembra? Faça esta questão sem consultar.”
- “Você acertou, mas ainda parece inseguro. Vamos verificar com outro exemplo.”
- “Você está confundindo dois conceitos. Vamos voltar um passo.”

O aconselhamento deve ser curto, contextual e proporcional.

---

## 12. Estrutura pedagógica de uma aula

A aula planejada continua sendo a base. A IA adapta a experiência ao redor dela.

Modelo conceitual:

```text
CONCEITO NOVO
     ↓
EXEMPLO GUIADO
     ↓
TENTATIVA DO ALUNO
     ↓
FEEDBACK
     ↓
PRÁTICA
     ↓
VERIFICAÇÃO
     ↓
CONTINUAÇÃO
```

A IA pode criar pequenos desvios quando necessário:

```text
                  CONCEITO
                     ↓
                  TENTATIVA
                     ↓
              ┌──────┴──────┐
              ↓             ↓
            ACERTO         ERRO
              ↓             ↓
          continua      nova tentativa
                            ↓
                       precisa ajuda?
                         /       \
                       não        sim
                       ↓           ↓
                   continua      dica
                                   ↓
                              nova tentativa
                                   ↓
                              explicação
                                   ↓
                               retorna
```

O aluno não deve perder a estrutura da aula por causa de intervenções excessivas.

---

## 13. Três camadas do sistema pedagógico

### Aula

Fornece o conteúdo planejado e a sequência curricular.

### IA

Observa, responde, explica, dá dicas e aconselha quando necessário.

### Motor pedagógico

Usa evidências para decidir prioridades de revisão, prática e progressão.

```text
AULA
  ↓
INTERAÇÃO DO ALUNO
  ↓
EVIDÊNCIAS
  ↓
MOTOR PEDAGÓGICO
  ↓
DECISÃO
  ↓
IA / PRÓXIMA ATIVIDADE
```

A IA conversacional não deve ser responsável sozinha por todo o diagnóstico pedagógico.

---

## 14. Domínio + confiança

O mapa do aluno deve considerar não apenas uma estimativa de domínio, mas também a confiança nessa estimativa.

Exemplo:

```text
Porcentagem
Domínio: alto
Confiança: alta

Equações
Domínio: alto
Confiança: baixa
```

O segundo caso pode ocorrer quando o aluno acertou poucas questões ou quando as evidências ainda são insuficientes.

Isso evita conclusões excessivamente confiantes a partir de amostras pequenas.

---

## 15. Relação com o Modelo de Avaliação

A adaptação pedagógica não pode destruir a representação do exame.

O aluno influencia a seleção **dentro dos limites do Modelo de Avaliação**.

```text
MODELO DO EXAME
      ↓
define limites e cobertura
      ↓
MOTOR PEDAGÓGICO
      ↑
MAPA DO ALUNO
      ↓
SIMULADO / PRÁTICA
```

Exemplo:

Se História aparece de forma consistente em determinado exame, ela precisa continuar representada mesmo quando o aluno já está bem nela.

Se uma disciplina não faz parte daquele exame, uma dificuldade do aluno nessa disciplina não deve automaticamente dominar a preparação daquele objetivo.

---

## 16. Questões geradas por IA

A geração de questões deve ser usada de maneira estratégica, principalmente quando uma questão nova acrescentar valor pedagógico real.

Não gerar questões automaticamente apenas porque o aluno terminou uma aula.

Preferir, quando possível:

1. questões existentes e validadas;
2. questões equivalentes já disponíveis;
3. questões de transferência já validadas;
4. geração por IA quando houver necessidade real;
5. validação antes de disponibilizar questões geradas.

Isso reduz custo de tokens e, principalmente, reduz a dependência de conteúdo gerado sem controle.

---

## 17. Princípios consolidados

1. **O aluno deve tentar antes da solução.**
2. **Erro é evidência, não sentença.**
3. **Acerto isolado também não prova domínio.**
4. **A IA deve preferir dicas graduais a respostas imediatas.**
5. **A IA não deve interromper sem necessidade.**
6. **“Explique com suas palavras” é opcional e diagnóstico.**
7. **A escrita não é obrigação universal.**
8. **Explicações devem poder ficar mais simples quando necessário.**
9. **O sistema deve analisar a qualidade das questões antes de usar seus resultados como evidência forte.**
10. **O mapa do aluno deve trabalhar com domínio e confiança.**
11. **A adaptação deve respeitar o Modelo de Avaliação do curso.**
12. **Questões geradas por IA devem ser estratégicas e validadas.**
13. **A IA deve promover autonomia, não dependência.**
14. **O objetivo é aprendizagem real e preparação para a prova, não maximizar interações com a IA.**

---

## 18. Referências de pesquisa utilizadas

As pesquisas realizadas durante a definição deste documento incluíram literatura sobre:

- retrieval practice / practice testing;
- distributed practice;
- self-explanation;
- tutoria adaptativa;
- Knowledge Tracing;
- análise psicométrica de itens;
- assistência de IA e autonomia do estudante;
- geração e validação de questões.

Projetos open-source consultados como referências técnicas/pedagógicas incluem:

- OATutor;
- KT4EQG;
- KT-PSP;
- ShinyItemAnalysis;
- Adaptive Testing / bibliotecas de Computerized Adaptive Testing;
- projetos de tutoria adaptativa com modelos persistentes de aluno.

Essas referências são **fontes de inspiração e comparação**, não componentes automaticamente adotados pelo Bravura.

---

## 19. Regra final

> **O Bravura deve usar IA para tornar o estudo mais inteligente, não para tornar o aluno menos ativo.**

O sistema deve buscar o equilíbrio entre:

```text
AUTONOMIA DO ALUNO
        +
ASSISTÊNCIA DA IA
        +
EVIDÊNCIA PEDAGÓGICA
        +
FIDELIDADE À AVALIAÇÃO
        ↓
APRENDIZAGEM MAIS EFICIENTE
```
