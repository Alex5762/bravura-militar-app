# Especificação Final — Bloco 4 e Fundação Pedagógica

**Projeto:** Bravura Militar  
**Data:** 01/09/2026  
**Status:** especificação consolidada para evolução incremental

## 1. Escopo

O Bloco 4 existente permanece responsável pela Oficina de Redação e IA Assistente. A camada de aprendizagem adaptativa é transversal e reutiliza a infraestrutura dos Blocos 2–4; não deve ser confundida com uma nova versão do Bloco 4.

## 2. Contratos pedagógicos

- O servidor é autoridade para estado, autorização, quota e persistência.
- Evidência é histórica e imutável conceitualmente; estado de domínio é derivado.
- Uma única resposta não determina domínio.
- O motor determinístico decide a ação pedagógica básica; LLM personaliza explicações/feedback quando necessário.
- Erro é evidência para diagnóstico, não punição.
- Reutilizar questões validadas antes de gerar novas questões.
- Simulados são distintos de prática e devem respeitar o exame-alvo.
- Cursos diferentes permanecem contextos separados por aluno.

## 3. Fundação implementada nesta etapa

### `skills`
Representa uma habilidade/conceito associado ao exame, disciplina e curso. A primeira versão deriva habilidades dos tópicos existentes para evitar inventar uma taxonomia excessiva.

### `learning_evidence`
Registra a evidência associada a uma habilidade, atividade, resultado e contexto. Possui unicidade por aluno/habilidade/atividade para impedir duplicação do mesmo evento.

### `skill_mastery`
Materializa o estado atual derivado das cinco evidências mais recentes. Estados: `not_evaluated`, `reinforce`, `developing`, `consolidated`, `maintenance`.

## 4. Regra V1 de domínio

- 0 evidências → `not_evaluated`;
- menos de 3 evidências → `developing`;
- 3–5 evidências com acurácia recente <= 40% → `reinforce`;
- 5 evidências com acurácia recente >= 80% → `consolidated`;
- demais casos → `developing`;
- habilidade anteriormente consolidada e sem evidência recente entra em `maintenance` conforme regra de recência.

Esses limites são deliberadamente simples e deverão ser recalibrados apenas com dados reais e validação pedagógica. Não são uma afirmação de que porcentagem de acerto seja sinônimo de aprendizagem.

## 5. Próxima ação

A seleção de próxima atividade deve combinar estado de domínio, evidência recente, relevância para o exame, recência, histórico de erros, pré-requisitos e contexto do curso. A V1 não delega essa decisão a um LLM.

## 6. Integração atual

Nesta primeira implementação, respostas de `exam_answers` geram automaticamente evidência quando a questão possui `skill_id`. Prática, flashcards, checkpoints e redações devem ser integrados em incrementos posteriores, reutilizando a mesma tabela de evidências.

## 7. Fora do escopo desta etapa

- Knowledge Tracing probabilístico;
- geração automática de questões por aluno;
- dashboard complexo de mastery;
- previsão da próxima prova;
- mistura automática de cursos;
- uso obrigatório de IA para cada decisão pedagógica.

## 8. Critério de qualidade

Toda evolução deve preservar o princípio: **primeiro evidência, depois interpretação, depois decisão**.
