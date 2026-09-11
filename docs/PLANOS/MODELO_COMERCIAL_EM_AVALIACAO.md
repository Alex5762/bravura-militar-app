# Modelo comercial em avaliação — acesso da plataforma e IA

**Status:** decisão em aberto — **não implementar agora**  
**Data:** 2026-09-10  
**Branch de planejamento:** `feat/frontend-v2-pwa`

## Contexto

O modelo comercial original associa planos a determinados preparatórios/cursos (ex.: ESA, Combo Forças Armadas, Acesso Total). Durante a revisão do frontend, surgiu uma alternativa que pode escalar melhor caso a plataforma cresça para novos preparatórios e, futuramente, outros concursos.

## Hipótese principal em avaliação

A plataforma continuaria **100% paga para estudar**: não existiria acesso completo gratuito aos cursos.

Todo aluno precisaria de uma **assinatura ativa** para entrar na área de estudos. A hipótese é que todos os planos pagos liberem a biblioteca completa de cursos/preparatórios disponíveis, enquanto a principal diferença entre os níveis de assinatura seja a quantidade/capacidade de uso de recursos com IA.

```text
ASSINATURA OBRIGATÓRIA
|
|____ Acesso à plataforma
|     |____ Todos os cursos/preparatórios disponíveis
|     |____ Aulas
|     |____ Provas e simulados
|     |____ Flashcards
|     |____ Caderno de erros
|     |____ TAF
|     |____ Progresso e desempenho
|
|____ Recursos com IA
      |____ Tutor IA
      |____ Correção de redação
      |____ Geração/explicação personalizada
      |____ Outros recursos generativos futuros
            |____ limites variam conforme o plano
```

## Estrutura comercial candidata

A referência discutida para o plano de entrada é **algo na faixa de R$ 70/mês**, mas preço, nomes e cotas ainda **não estão definidos**.

Possível estrutura conceitual:

```text
PLANO DE ENTRADA
|____ Todos os cursos
|____ Todas as ferramentas-base
|____ Cota menor de IA
|____ Menor número de correções de redação

PLANO INTERMEDIÁRIO
|____ Mesma biblioteca
|____ Cota maior de IA
|____ Mais correções e recursos personalizados

PLANO INTENSIVO
|____ Mesma biblioteca
|____ Cota alta de IA
|____ Cota alta de redações
|____ Uso voltado para preparação pesada
```

## Motivos para estudar essa alternativa

- Evita criar um plano diferente para cada concurso/preparatório.
- Facilita a expansão futura da biblioteca sem fragmentar demais o catálogo comercial.
- Mantém simples a experiência do aluno: ele escolhe o concurso-alvo, mas não precisa comprar cada curso separadamente.
- Faz o upgrade de plano acompanhar principalmente o componente de maior custo variável: uso de IA.
- Mantém o núcleo educacional consistente entre os assinantes.
- Pode funcionar melhor caso a plataforma deixe de ser exclusivamente militar no futuro.

## Pontos ainda não decididos

- Preços finais.
- Nomes dos planos.
- Quantidade de tokens/interações de IA por plano.
- Número de correções de redação por plano.
- Se haverá créditos extras/top-up.
- Quais recursos futuros consumirão franquia de IA.
- Margem desejada e custo real por aluno leve, médio e pesado.
- Como a regra atual de acesso por `plan_courses` será adaptada caso esse modelo seja aprovado.

## Regra de trabalho atual

**Não alterar billing, banco, RLS, `plan_courses`, cotas ou catálogo de planos por causa desta hipótese neste momento.**

A decisão comercial será retomada com calma depois da reorganização do frontend e da área de Configurações/Conta/Planos.

## Foco imediato do projeto

```text
AGORA
|
|____ Frontend V2
|     |____ organização das telas
|     |____ hierarquia dos componentes
|     |____ experiência desktop/mobile
|     |____ cursos e aulas bem organizados
|     |____ personalidade visual do Tutor IA
|
|____ Conta e Configurações
      |____ Perfil
      |____ Preferências de estudo
      |____ Conta e segurança
      |____ Área de planos/assinatura
      |____ Configurações do aplicativo

DEPOIS
|
|____ Retomar modelo comercial
      |____ comparar alternativas
      |____ calcular custos reais
      |____ definir preços/cotas
      |____ só então alterar arquitetura de acesso/billing
```

## Observação

O modelo original continua sendo a referência técnica vigente enquanto esta decisão não for fechada. Este documento registra apenas a hipótese comercial em avaliação e o ponto exato em que a discussão foi pausada.
