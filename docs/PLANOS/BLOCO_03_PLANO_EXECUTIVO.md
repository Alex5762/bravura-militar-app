# 🪖 Plano Executivo — Bloco 3

**Projeto:** Bravura Militar  
**Bloco:** 3 — Simulados, Caderno de Erros & Flashcards  
**Status:** 🟡 PLANEJADO — aguardando execução  
**Objetivo deste documento:** definir o caminho funcional, técnico, de segurança e de validação antes da implementação.

---

## 1. Regra deste plano

Este documento é a referência executiva do Bloco 3.

O executor deve implementar o bloco seguindo as decisões aqui definidas e a governança geral do projeto.

**Não iniciar uma mudança arquitetural relevante sem registrar a divergência e revisar o plano.** Uma Agent Skill pode recomendar uma solução, mas não substitui a arquitetura e a governança do Bravura Militar.

O Bloco 3 só poderá ser considerado concluído após implementação + testes + revisão das skills + auditoria independente.

---

## 2. Objetivo do bloco

Entregar o núcleo de avaliação e revisão de desempenho do aluno:

- configuração e execução de simulados;
- seleção correta de questões;
- cronômetro e controle da sessão;
- registro das respostas;
- correção oficial;
- cálculo oficial de pontuação;
- resultado por prova e disciplina;
- Caderno de Erros;
- recuperação/revisão de erros;
- Flashcards com progresso/SRS;
- atualização consistente das estatísticas do usuário.

### Fora do escopo

- billing/assinaturas;
- IA assistente/redação;
- TAF;
- certificação;
- administração avançada de banco de questões;
- painel administrativo completo.

---

## 3. Princípio arquitetural central

> **O cliente não é autoridade sobre autorização, correção, pontuação, progresso oficial ou resultado.**

O frontend é responsável pela experiência e pela coleta da intenção do usuário.

O servidor/banco é responsável pela verdade oficial.

Portanto, valores enviados pelo navegador como `is_correct`, `correct_count` ou `score_percentage` nunca podem ser aceitos como verdade sem validação server-side.

---

## 4. Fluxo oficial do simulado

```text
Usuário configura prova
        ↓
Servidor valida configuração
        ↓
Servidor cria exam_session
        ↓
Servidor seleciona questões compatíveis
        ↓
Cliente recebe somente os dados necessários para responder
        ↓
Usuário responde
        ↓
Resposta é registrada
        ↓
Servidor/banco determina correção
        ↓
Servidor/banco calcula resultado oficial
        ↓
Resultado é persistido
        ↓
Triggers/rotinas atualizam estatísticas e Caderno de Erros
        ↓
Frontend apresenta resultado
```

O fluxo não deve ter fallback silencioso para dados fake/local em produção.

---

## 5. Configuração do simulado

A configuração deve aceitar os parâmetros previstos pelo produto:

- concurso/edital (`target_exam`);
- disciplinas selecionadas;
- dificuldade;
- quantidade de questões.

### Regras

1. Os filtros escolhidos precisam realmente determinar as questões selecionadas.
2. O servidor não deve confiar cegamente em valores enviados pelo cliente.
3. A quantidade deve ser respeitada quando houver questões suficientes.
4. Se não houver questões suficientes, retornar estado explícito e seguro.
5. Não misturar questões fora dos filtros para completar a prova sem regra de produto documentada.
6. A criação da sessão deve ocorrer de forma confiável e persistida.

---

## 6. Seleção de questões

A seleção deve ocorrer no lado confiável e considerar:

- `target_exam`;
- disciplinas;
- dificuldade;
- quantidade;
- questões elegíveis;
- integridade e disponibilidade das questões.

A seleção pode usar SQL/RPC ou outra solução server-side compatível com a arquitetura atual.

### Importante

A sessão deve registrar quais questões pertencem àquela prova. A lista final não deve depender de uma nova consulta arbitrária do cliente durante a execução.

O mecanismo escolhido deve evitar que o usuário altere os filtros no navegador e obtenha questões fora da configuração registrada.

---

## 7. Proteção do gabarito

Durante a execução da prova, o cliente não deve receber desnecessariamente:

- `correct_option_index`;
- dados internos usados exclusivamente para correção;
- qualquer informação que permita descobrir o gabarito antes da resposta.

`explanation` também não deve ser enviado antes do momento adequado da experiência.

**Não basta esconder o gabarito com CSS, estado React ou campos não exibidos.** A informação sensível não deve fazer parte da superfície de dados entregue ao cliente durante a prova.

---

## 8. Registro e correção de respostas

O cliente deve enviar a intenção do aluno, por exemplo:

- `question_id`;
- alternativa escolhida;
- identificador da sessão.

O servidor/banco deve determinar:

- se a questão pertence à sessão;
- se a resposta é válida;
- se está correta;
- qual pontuação deve receber.

### Proibição

Não aceitar como autoridade:

- `is_correct` enviado pelo cliente;
- `correct_count` enviado pelo cliente;
- `score_percentage` enviado pelo cliente.

---

## 9. Resultado oficial

O resultado deve ser derivado das respostas reais registradas para aquela sessão.

Deve ser possível obter:

- total de questões;
- acertos;
- erros;
- percentual/nota;
- desempenho por disciplina;
- questões respondidas/não respondidas, quando aplicável.

O frontend pode calcular valores temporários para UX, mas o resultado persistido oficialmente deve ser calculado/validado no lado confiável.

---

## 10. Caderno de Erros

Uma resposta oficialmente incorreta deve alimentar o Caderno de Erros conforme as regras do produto.

Deve preservar associação com:

- usuário;
- questão;
- sessão/origem quando necessário;
- histórico relevante;
- status de revisão.

Uma adulteração de `is_correct` pelo cliente não pode impedir que um erro real entre no Caderno.

---

## 11. Flashcards / SRS

O módulo deve permitir:

- acesso aos flashcards elegíveis;
- resposta/revisão;
- persistência do progresso;
- atualização do estado SRS;
- associação correta ao usuário.

A persistência deve ser protegida por RLS e não pode permitir alteração do progresso de outro usuário.

---

## 12. Estatísticas

`user_stats` deve refletir os resultados oficiais.

A atualização deve ocorrer a partir de dados confiáveis do banco/servidor, nunca de métricas que o cliente possa falsificar.

Devem ser considerados, conforme o schema atual:

- questões respondidas;
- acertos;
- erros;
- tempo relevante;
- evolução necessária pelo produto.

---

## 13. Falhas e fallback

### Banco indisponível

Não criar prova fantasma/local para usuário autenticado.

### Falha ao criar sessão

Não iniciar uma prova que não possui sessão persistida.

### Falha ao buscar questões

Não substituir silenciosamente por `INITIAL_QUESTIONS` ou fixture.

### Falha ao salvar resposta

Não apresentar persistência como sucesso.

### Falha ao finalizar

Não apresentar resultado oficial como concluído se o resultado não foi persistido/calculado corretamente.

Fixtures continuam permitidas para desenvolvimento/testes isolados, desde que não contaminem o fluxo real.

---

## 14. Segurança / RLS

Revisar pelo menos:

- `exam_sessions` — usuário só acessa as próprias sessões;
- `exam_answers` — usuário só acessa respostas das próprias sessões;
- `error_notebook` — isolamento por usuário;
- `flashcard_progress` — isolamento por usuário;
- `user_stats` — isolamento por usuário;
- `questions` — limitar exposição de dados sensíveis;
- RPCs/functions — validar sessão, usuário e parâmetros;
- evitar confiar em identificadores ou flags enviados pelo cliente.

Qualquer função com `SECURITY DEFINER` deve ser revisada quanto a `search_path`, autorização e possibilidade de abuso.

---

## 15. Testes obrigatórios de segurança

### Adulteração de correção

Enviar `is_correct=true` para uma resposta errada.

**Esperado:** o resultado oficial continua errado.

### Adulteração de nota

Enviar `correct_count=total` ou `score_percentage=100`.

**Esperado:** esses valores não determinam o resultado oficial.

### Adulteração de filtros

Alterar `target_exam`, disciplina, dificuldade ou quantidade no cliente depois da criação da sessão.

**Esperado:** não conseguir alterar a composição oficial da sessão de forma indevida.

### Exposição de gabarito

Inspecionar payloads/respostas do navegador durante a prova.

**Esperado:** não encontrar o gabarito ou dados internos desnecessários para correção.

### Isolamento entre usuários

Tentar acessar sessão, resposta, caderno, flashcard ou estatística de outro usuário.

**Esperado:** acesso negado.

### Falhas

Simular falha de criação de sessão, consulta, resposta e finalização.

**Esperado:** sem fallback falso e sem estado oficial inconsistente.

---

## 16. Skills obrigatórias

Conforme `docs/VALIDACOES/MATRIZ_SKILLS_POR_BLOCO.md`:

- `supabase-official`;
- `postgresql-supabase-best-practices`;
- `react-nextjs-best-practices`;
- `security-review`;
- `systematic-debugging`.

As skills devem participar tanto da implementação quanto da revisão.

O relatório deve apresentar **evidências verificáveis**, não apenas declarar que uma skill foi utilizada.

---

## 17. Critérios de aceite

### Simulados

- [ ] Configuração funcional.
- [ ] Filtros realmente aplicados.
- [ ] Sessão persistida.
- [ ] Questões selecionadas no lado confiável.
- [ ] Quantidade respeitada.
- [ ] Timer funcional.
- [ ] Respostas persistidas.
- [ ] Correção server-side/banco.
- [ ] Resultado oficial server-side/banco.
- [ ] Resultado por disciplina.

### Segurança

- [ ] Gabarito não exposto durante a prova.
- [ ] `is_correct` não é confiado ao cliente.
- [ ] `correct_count` não é confiado ao cliente.
- [ ] `score_percentage` não é confiado ao cliente.
- [ ] RLS validado.
- [ ] RPCs/functions revisadas.
- [ ] Testes de adulteração aprovados.

### Caderno de Erros

- [ ] Erros reais entram no caderno.
- [ ] Erros não podem ser mascarados por payload adulterado.
- [ ] Isolamento por usuário validado.
- [ ] Recuperação/revisão funcional.

### Flashcards

- [ ] Revisão funcional.
- [ ] SRS persistido.
- [ ] Isolamento por usuário.

### Qualidade

- [ ] Build.
- [ ] Typecheck.
- [ ] Lint.
- [ ] Testes relevantes.
- [ ] Relatório de execução atualizado.
- [ ] Evidências das skills registradas.
- [ ] Auditoria independente concluída.

---

## 18. Regra de fechamento

O executor **não pode marcar este plano como validado apenas por concluir a implementação**.

O fechamento exige:

```text
Implementação
    ↓
Testes
    ↓
Skills
    ↓
Evidências
    ↓
Auditoria independente
    ↓
Correções finais
    ↓
Documentação
    ↓
🟢 VALIDADO
```

Até lá, o status permanece **🟡 em execução/validação**.
