# 🧭 Governança e Regras de Execução — Bravura Militar

Este documento define as regras que devem orientar qualquer pessoa ou IA que trabalhe no Bravura Militar.

O objetivo é permitir desenvolvimento rápido sem perder direção de produto, consistência arquitetural, segurança, rastreabilidade ou qualidade.

---

## 1. Fonte de verdade por assunto

Cada tipo de informação deve possuir uma fonte principal:

- `README.md` → estado geral, roadmap e marcos do projeto;
- `ARCHITECTURE.md` → arquitetura técnica e decisões estruturais;
- `PLANO_EXECUTIVO_BRAVURA_MILITAR.md` → visão do produto, estratégia, pedagogia e plano diretor;
- `docs/GOVERNANCA.md` → regras de execução e documentação;
- `docs/AGENT_SKILLS.md` → inventário e homologação de Agent Skills oficiais;
- `docs/` → decisões, validações e registros específicos;
- código → implementação real do sistema.

Evitar duplicação de informações. Quando uma informação já possuir uma fonte de verdade, os demais documentos devem referenciá-la em vez de criar versões concorrentes.

---

## 2. Planejado ≠ Implementado ≠ Validado

O projeto utiliza três estados distintos:

### 📝 Planejado

Foi definido na documentação, mas ainda não existe como funcionalidade implementada.

### 🟡 Implementado

Existe no código, porém ainda não passou pela validação completa.

### 🟢 Validado

Foi implementado, testado e revisado contra:

- requisitos do produto;
- arquitetura;
- segurança;
- dados;
- UX;
- comportamento esperado.

Uma funcionalidade não deve ser considerada concluída apenas porque o código foi escrito.

---

## 3. Respeitar a ordem dos blocos

Os seis blocos formam a sequência oficial de implementação.

Não implementar funcionalidades de blocos futuros antecipadamente sem uma decisão explícita e documentada.

Se durante um bloco surgir uma ideia relacionada a uma etapa futura:

1. registrar a ideia;
2. avaliar a necessidade;
3. não alterar o escopo automaticamente;
4. implementar somente após decisão autorizada.

---

## 4. Não alterar requisitos para facilitar a implementação

Se um requisito for tecnicamente difícil, não deve ser silenciosamente simplificado, removido ou substituído.

O procedimento correto é:

1. identificar o problema;
2. explicar o impacto;
3. apresentar alternativas;
4. registrar a decisão;
5. implementar a alternativa aprovada.

---

## 5. Analisar antes de modificar

Antes de criar, substituir ou refatorar qualquer parte relevante do sistema, verificar o que já existe.

Nunca:

- recriar uma funcionalidade existente sem necessidade;
- duplicar componentes;
- criar tabelas redundantes;
- instalar dependências que já possuem equivalente no projeto;
- substituir uma solução existente sem entender sua finalidade.

---

## 6. Desenvolvimento incremental

Preferir mudanças pequenas, verificáveis e reversíveis.

Cada etapa deve, quando possível, seguir:

**implementar → testar → revisar → corrigir → documentar**

Evitar grandes alterações que misturem diversas funcionalidades independentes sem necessidade.

---

## 7. Dependências e infraestrutura

Não adicionar biblioteca, serviço ou infraestrutura apenas por conveniência.

Antes de adicionar uma dependência relevante, avaliar:

- necessidade real;
- alternativa já disponível na stack;
- impacto no bundle;
- manutenção;
- segurança;
- complexidade introduzida.

A solução mais simples que atende corretamente ao requisito deve ser preferida.

---

## 8. Problemas não podem ser escondidos

Erros, limitações, workarounds, TODOs, funcionalidades parciais e débitos técnicos conhecidos devem ser registrados.

Nunca mascarar um problema apenas para fazer:

- build passar;
- teste passar artificialmente;
- interface parecer concluída;
- documentação declarar uma feature pronta.

Se algo estiver incompleto, o estado deve refletir isso.

---

## 9. Dados reais, mocks e stubs

Mocks, stubs e dados fictícios são permitidos durante desenvolvimento e prototipação, desde que estejam claramente identificados.

Nunca considerar:

> interface funcionando com dados mockados

como equivalente a:

> funcionalidade integrada e pronta.

Antes de validar um bloco, identificar quais partes utilizam dados reais e quais ainda dependem de mocks.

---

## 10. Critérios de aceite

Cada bloco deve possuir critérios claros para determinar quando pode ser considerado concluído.

Os critérios devem descrever comportamento observável do produto, e não apenas arquivos ou componentes criados.

Exemplo:

❌ `Tela de login criada.`

✅ `Usuário consegue cadastrar, autenticar, manter sessão, acessar área protegida e encerrar a sessão.`

---

## 11. Testar fluxos, não apenas componentes

Testes devem cobrir os fluxos principais do produto sempre que aplicável.

Exemplos:

- cadastro → login → sessão → rota protegida → logout;
- curso → módulo → aula → conclusão → progresso;
- simulado → respostas → finalização → resultado → caderno de erros;
- redação → envio → correção → resultado → histórico;
- assinatura → checkout → webhook → acesso liberado.

Um componente funcionando isoladamente não garante que o fluxo do produto esteja funcionando.

---

## 12. Segurança faz parte da implementação

Segurança não é uma etapa opcional ou exclusivamente final.

Toda funcionalidade que manipula dados deve considerar desde sua implementação:

- autenticação;
- autorização;
- RLS;
- isolamento por usuário;
- permissões administrativas;
- exposição de dados;
- validação de entrada;
- secrets e variáveis de ambiente;
- acesso a conteúdo premium.

Decisões significativas de segurança e arquitetura devem consultar, quando aplicável:
1. documentação oficial da tecnologia;
2. padrões reconhecidos de mercado (ex.: OWASP ASVS, OWASP Top 10);
3. implementações/repositórios reais no GitHub.

A governança detalhada, matriz de controles e critérios de gate pré-piloto estão formalizados em [`docs/SEGURANCA/BLOCO_S_SEGURANCA_ABUSO_HARDENING.md`](./SEGURANCA/BLOCO_S_SEGURANCA_ABUSO_HARDENING.md).

---

## 13. Mobile-first

O Bravura deve ser pensado prioritariamente para o uso real do candidato, incluindo estudo pelo celular.

Uma implementação não deve ser considerada boa apenas porque funciona em desktop.

---

## 14. IA como ferramenta pedagógica

A IA do Bravura deve existir para melhorar a preparação do aluno.

Não transformar o produto em um simples chatbot genérico.

Quando possível, recursos de IA devem considerar contexto relevante, como:

- concurso;
- edital;
- matéria;
- desempenho;
- questões;
- erros;
- histórico do aluno.

---

## 15. Autoridade da IA

As IAs utilizadas no desenvolvimento são **executoras e consultoras técnicas**, não proprietárias da direção do produto.

A IA pode:

- identificar problemas;
- sugerir melhorias;
- propor soluções;
- apontar riscos;
- recomendar refatorações.

A IA não pode, por iniciativa própria:

- redefinir o escopo do produto;
- alterar regras de negócio;
- trocar tecnologias estruturais sem justificativa;
- pular blocos;
- remover requisitos;
- considerar uma feature validada sem validação;
- apagar documentação para simplificar o projeto.

Mudanças relevantes devem ser apresentadas, justificadas e decididas antes de serem incorporadas.

---

## 16. Quando houver dúvida, sinalizar

Se uma decisão puder alterar significativamente:

- produto;
- arquitetura;
- banco de dados;
- segurança;
- UX;
- custos;
- integrações externas;
- roadmap;

não tomar uma decisão silenciosa.

A dúvida deve ser registrada e levada para decisão.

---

## 17. Mudanças de arquitetura

Qualquer mudança estrutural relevante deve:

1. explicar o problema que motivou a mudança;
2. descrever a solução proposta;
3. avaliar impactos;
4. atualizar `ARCHITECTURE.md` quando aprovada;
5. registrar a decisão quando necessário.

A arquitetura não deve divergir da documentação sem registro.

---

## 18. Registro de decisões

Decisões importantes devem ser registradas para preservar o contexto do projeto.

Uma decisão deve responder, quando aplicável:

- qual era o problema;
- quais alternativas foram consideradas;
- qual solução foi escolhida;
- por que foi escolhida;
- quais impactos ou trade-offs existem.

Quando o volume justificar, decisões podem ser organizadas em um arquivo específico dentro de `docs/`.

---

## 19. Conclusão de um bloco

Antes de avançar para o bloco seguinte:

1. implementar o escopo;
2. executar testes;
3. verificar os fluxos principais;
4. revisar arquitetura;
5. revisar segurança;
6. revisar UX;
7. identificar pendências;
8. documentar resultados;
9. atualizar o status no README;
10. somente então considerar o bloco validado.

---

## 20. Atualização da documentação

Após cada marco relevante, a documentação deve refletir o estado real do projeto.

No mínimo, ao concluir um bloco validado, atualizar:

- status no `README.md`;
- documentação específica do bloco, quando existir;
- arquitetura, caso tenha mudado;
- registro de decisões, quando aplicável;
- pendências conhecidas.

---

## 21. Código é a realidade final

Quando documentação e implementação divergirem, a divergência deve ser explicitamente identificada.

Não assumir automaticamente que a documentação está correta nem que o código está correto.

O conflito deve ser analisado e resolvido, atualizando a fonte de verdade correspondente.

---

## 22. Regra de ouro

> **Construir rápido, mas nunca rápido demais para perder a direção.**

O objetivo do processo é permitir que o Bravura evolua rapidamente sem transformar velocidade em dívida técnica, confusão documental ou desvio do produto.
