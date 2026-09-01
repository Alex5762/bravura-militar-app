# 🔎 Validação do Bloco 1 — Fundação Visual & Autenticação

**Projeto:** Bravura Militar  
**Bloco:** 1 — Fundação Visual & Autenticação  
**Commit auditado:** `91e7e9fbd997b384b5866970bea76023f4ba41f7`  
**Status:** 🔴 Não validado  
**Data da auditoria:** 31/08/2026

---

## 1. Objetivo do bloco

O Bloco 1 tem como objetivo estabelecer a fundação do ambiente autenticado do Bravura Militar, incluindo autenticação, proteção de rotas, shell da aplicação, navegação responsiva e onboarding inicial.

O critério de conclusão não é apenas a existência dos componentes, mas o funcionamento integrado dos fluxos e sua aderência à arquitetura e às regras de governança do projeto.

---

## 2. O que a implementação declara entregar

O commit auditado possui a mensagem:

> `feat(bloco-1): implementar fundacao visual, autenticacao, shell base e onboarding`

O próprio README foi atualizado pela implementação para indicar **“🟡 Implementado (aguardando validação formal)”**, e o próximo marco passou a ser a validação do Bloco 1. Isso está correto segundo a governança do projeto.

Escopo declarado do bloco:

- cadastro;
- login;
- recuperação de senha;
- logout;
- sessão persistente;
- proteção de rotas;
- shell autenticado;
- sidebar;
- topbar;
- navegação mobile;
- middleware Supabase;
- onboarding inicial.

---

## 3. Resultado da auditoria inicial

### 🟢 Confirmado no código

- Cadastro integrado ao Supabase Auth.
- Login integrado ao Supabase Auth.
- Tratamento básico de erros de autenticação.
- Middleware utilizando Supabase SSR para atualização da sessão.
- Proteção de rotas autenticadas.
- Redirecionamento de usuários não autenticados para login.
- Estrutura de shell autenticado.
- Sidebar desktop.
- Topbar.
- Navegação mobile.
- Persistência local da preferência de sidebar.
- Interface de onboarding para seleção de concurso-alvo.

### 🟡 Implementado, mas ainda precisa de validação

- Recuperação de senha e fluxo completo de redefinição.
- Logout e encerramento efetivo da sessão.
- Persistência e comportamento completo da sessão em diferentes cenários.
- RLS aplicado ao fluxo completo.
- Responsividade e acessibilidade em diferentes tamanhos de tela.
- Fluxos integrados de autenticação e onboarding.

### 🔴 Pendências encontradas

#### 3.1 Onboarding não está persistido no banco

A seleção do concurso-alvo está sendo armazenada em `localStorage` (`bravura_target_exam`) no shell/layout.

Isso permite que a interface preserve a seleção no mesmo navegador, mas não transforma a informação em dado persistente da conta do aluno.

Impactos:

- perda da informação ao trocar de dispositivo/navegador;
- ausência de fonte persistente no perfil do usuário;
- dificuldade de utilização futura do concurso-alvo pelo backend e demais módulos.

**Ação necessária:** definir e implementar a persistência do concurso-alvo no modelo de usuário/perfil apropriado, respeitando a arquitetura e RLS.

#### 3.2 Redirecionamento pós-login precisa ser endurecido

O fluxo de login utiliza o parâmetro `redirectTo` da URL e encaminha o usuário para esse destino.

A implementação precisa validar que o destino seja interno e permitido antes de executar a navegação.

**Ação necessária:** restringir o redirect a rotas internas/permitidas e impedir destinos externos ou malformados.

#### 3.3 Integração entre `auth.users` e perfil público precisa ser confirmada

A migration inicial possui a estrutura de `public.users`, enquanto o cadastro utiliza `user_metadata` no Supabase Auth.

É necessário confirmar que o fluxo de cadastro cria/atualiza corretamente o registro correspondente em `public.users` ou implementar o mecanismo definido pela arquitetura para essa sincronização.

**Ação necessária:** validar o fluxo real `auth.users → public.users` e corrigir caso não exista criação automática ou equivalente seguro.

---

## 4. Declarações da IA × confirmação da auditoria

A implementação demonstra, pelo commit e pelos arquivos alterados, que a IA efetivamente trabalhou em autenticação, shell e onboarding.

Entretanto, o commit não substitui um relatório formal de execução/testes. Não foi identificado no material auditado um registro separado contendo, de forma completa:

- todos os testes executados;
- resultados dos testes;
- cenários manuais testados;
- limitações conhecidas;
- pendências técnicas;
- evidência de validação em diferentes dispositivos/tamanhos.

Portanto, **“implementado” não deve ser interpretado como “validado”**.

---

## 5. Critérios de aceite para validação final

O Bloco 1 poderá ser marcado como 🟢 Validado quando, no mínimo:

### Autenticação

- [ ] usuário consegue criar conta;
- [ ] validações básicas de cadastro funcionam;
- [ ] login funciona;
- [ ] logout funciona;
- [ ] recuperação de senha funciona ponta a ponta;
- [ ] sessão persiste corretamente;
- [ ] sessão expirada é tratada corretamente;
- [ ] usuário não autenticado não acessa áreas protegidas;
- [ ] usuário autenticado não fica preso nas páginas públicas de autenticação.

### Segurança

- [ ] middleware protege as rotas previstas;
- [ ] redirect pós-login é seguro;
- [ ] dados do usuário estão isolados por RLS;
- [ ] criação/sincronização do perfil público é segura;
- [ ] nenhum segredo é exposto no cliente.

### Shell

- [ ] sidebar funciona no desktop;
- [ ] topbar funciona;
- [ ] navegação mobile funciona;
- [ ] estado da navegação não quebra ao recarregar;
- [ ] layout funciona em telas pequenas e grandes;
- [ ] navegação não gera rotas quebradas.

### Onboarding

- [ ] aparece no primeiro acesso conforme regra definida;
- [ ] seleção do concurso é persistida na conta;
- [ ] seleção pode ser alterada posteriormente;
- [ ] informação fica disponível para os módulos futuros;
- [ ] onboarding não interfere no fluxo de autenticação.

### Qualidade

- [ ] build passa;
- [ ] lint/typecheck passam;
- [ ] testes disponíveis passam;
- [ ] fluxos principais foram verificados manualmente;
- [ ] documentação foi atualizada;
- [ ] pendências conhecidas foram registradas.

---

## 6. Decisão atual

**🔴 BLOCO 1 — NÃO VALIDADO**

A implementação possui uma base sólida e cobre grande parte do escopo visual e de autenticação, mas ainda existem pendências que precisam ser resolvidas antes da aprovação formal.

As principais são:

1. persistência real do concurso-alvo;
2. endurecimento do `redirectTo`;
3. confirmação/correção da sincronização entre `auth.users` e `public.users`;
4. validação dos fluxos completos de autenticação, sessão, logout, recuperação de senha e RLS.

**O Bloco 2 não deve ser considerado iniciado como etapa de implementação até que o Bloco 1 seja formalmente validado.**

---

## 7. Próxima ação

Enviar ao executor apenas as correções necessárias desta auditoria, sem ampliar o escopo do Bloco 1.

Após as correções, executar nova auditoria contra este documento e atualizar a decisão para:

- 🟢 Validado; ou
- 🟡 Implementado, mas ainda pendente; ou
- 🔴 Não validado.
