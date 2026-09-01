# 📋 Relatório de Execução & Gate de Validação — BLOCO 2: Hub Principal, Cursos & Player

**Projeto:** Bravura Militar  
**Bloco:** 2 — Hub Principal, Cursos & Player  
**Data da Auditoria:** 31/08/2026  
**Status da Execução:** 🟡 Implementado (aguardando validação formal)  
**Matriz de Governança:** `docs/VALIDACOES/MATRIZ_SKILLS_POR_BLOCO.md`

---

## 1. Agent Skills Utilizadas na Revisão e Correções

Em estrita conformidade com a Matriz de Skills por Bloco (`MATRIZ_SKILLS_POR_BLOCO.md`), foram aplicadas as 5 skills obrigatórias:

| # | Skill | Escopo Revisado no Bloco 2 |
|---|---|---|
| **1** | **`supabase-official`** | Clientes `@supabase/ssr`, verificação explícita do objeto `{ error }` em mutações assíncronas do Supabase e gerenciamento de sessão resiliente. |
| **2** | **`postgresql-supabase-best-practices`** | Políticas RLS estritas em `public.lessons` (`lessons_by_plan` com checagem de assinatura ativa em `subscriptions` + `plan_courses` e `is_free_preview = true`), triggers em `user_stats` e seed relacional. |
| **3** | **`react-nextjs-best-practices`** | Rotas dinâmicas do App Router, remoção total de fallbacks arbitrários (`INITIAL_COURSES[0]`), telas 404 estritas para cursos e aulas inexistentes, e acessibilidade. |
| **4** | **`security-review`** | Fechamento de brechas de autorização em aulas pagas, validação de integridade em upserts e proteção contra acesso indevido a conteúdo exclusivo de planos. |
| **5** | **`systematic-debugging`** | Reversão visual imediata do estado otimista em caso de erro de persistência de progresso e exibição de alertas semânticos claros ao usuário. |

---

## 2. Correções Pós-Auditoria Independente

### 1. RLS de `lessons` (`postgresql-supabase-best-practices` + `security-review`)
- **Problema encontrado:** A policy anterior permitia leitura de todas as aulas apenas com base no status publicado do curso (`courses.is_published`), ignorando o plano de assinatura do aluno.
- **Evidência no código (`supabase/migrations/003_courses_modules_lessons.sql`):**
  ```sql
  DROP POLICY IF EXISTS "lessons_read_published" ON public.lessons;
  DROP POLICY IF EXISTS "lessons_by_plan" ON public.lessons;

  CREATE POLICY "lessons_by_plan" ON public.lessons
      FOR SELECT USING (
          is_free_preview = true
          OR EXISTS (
              SELECT 1 FROM public.modules m
              JOIN public.courses c ON c.id = m.course_id
              JOIN public.plan_courses pc ON pc.course_id = c.id
              JOIN public.subscriptions s ON s.plan_id = pc.plan_id
              WHERE m.id = lessons.module_id
                AND s.user_id = auth.uid()
                AND s.status = 'active'
          )
      );
  ```
- **Correção aplicada:** Política substituída por `lessons_by_plan`, aplicando autorização estrita: somente alunos com assinatura ativa no plano que engloba o curso têm acesso às aulas completas, mantendo acesso público exclusivo para aulas com `is_free_preview = true`. Adicionado também o seed de `plans` e `plan_courses`.

---

### 2. Tratamento de Erros e Reversão Visual em `user_progress` (`supabase-official` + `systematic-debugging`)
- **Problema encontrado:** A chamada `supabase.from("user_progress").upsert(...)` não verificava o retorno `{ error }`. Em caso de erro de rede ou permissão negada pelo RLS, a interface exibia sucesso e mantinha a aula marcada falsamente como concluída.
- **Evidência no código (`src/components/courses/LessonPlayer.tsx`):**
  ```tsx
  // Conclusão Otimista da Aula com Verificação de Erro e Reversão
  const handleToggleCompleted = async () => {
    const previousState = isCompleted;
    const newCompleted = !previousState;
    setIsCompleted(newCompleted); // Atualização otimista imediata na UI
    setProgressError(null);

    setIsSavingProgress(true);
    try {
      // ... resolução do targetUserId ...
      const { error } = await supabase.from("user_progress").upsert({
        user_id: targetUserId,
        lesson_id: currentLesson.id,
        completed: newCompleted,
        completed_at: newCompleted ? new Date().toISOString() : null,
        last_accessed_at: new Date().toISOString(),
      });

      if (error) throw error;

      if (newCompleted && nextLesson) {
        router.refresh();
      }
    } catch (err: any) {
      console.error("Erro ao persistir progresso da aula:", err);
      setIsCompleted(previousState); // Reverte o estado visual imediatamente
      setProgressError("Não foi possível salvar o progresso. Verifique sua conexão e tente novamente.");
      setTimeout(() => setProgressError(null), 4000);
    } finally {
      setIsSavingProgress(false);
    }
  };
  ```
- **Correção aplicada:** `upsert()` agora desestrutura e valida `{ error }`. Se houver erro, a UI reverte o estado instantaneamente para `previousState` e exibe um alerta de erro estilizado em vermelho. O mesmo tratamento com desestruturação de `{ error }` foi aplicado ao salvamento de anotações (`handleSaveNotes`).

---

### 3. URLs Inválidas e Remoção de Fallbacks Arbitrários (`react-nextjs-best-practices`)
- **Problema encontrado:** Em `/cursos/[slug]` e `/cursos/[slug]/aula/[lessonId]`, quando o slug ou o `lessonId` não existiam, o sistema recorria a `INITIAL_COURSES[0]` ou abria a primeira aula do curso por fallback arbitrário.
- **Evidência no código:**
  - Em `src/app/(dashboard)/cursos/[slug]/page.tsx`:
    ```tsx
    const initialCourse = INITIAL_COURSES.find((c) => c.slug === slug);
    const resolvedCourse: CourseWithProgress | null = dbCourse || initialCourse || null;

    if (!resolvedCourse) {
      setCourse(null);
      setModules([]);
      return;
    }
    ```
  - Em `src/app/(dashboard)/cursos/[slug]/aula/[lessonId]/page.tsx`:
    ```tsx
    // Identifica a aula estritamente pelo ID ou slug correspondente
    let activeLesson: LessonWithProgress | null = null;
    for (const mod of resolvedModules) {
      const found = mod.lessons.find((l) => l.id === lessonId || l.slug === lessonId);
      if (found) {
        activeLesson = found;
        break;
      }
    }
    // Sem fallback arbitrário para primeira aula
    ```
- **Correção aplicada:** Remoção de `INITIAL_COURSES[0]`. Se o slug não existir, é renderizada uma tela de "Curso não encontrado" com link para voltar ao catálogo. Se o `lessonId` não existir no curso, é exibida a tela de "Aula não encontrada" com link para voltar à trilha do curso.

---

## 3. Matriz de Testes Executados

### Testes Automatizados (Build & Typecheck)
- [x] **Compilação Next.js (`npm run build`):** 15 rotas geradas com sucesso, **0 erros de TypeScript**, **0 warnings de lint**.

### Testes Manuais de Fluxo e Resiliência
- [x] **RLS de Lessons:** Verificação de que aulas com `is_free_preview = false` exigem assinatura ativa no plano correspondente via `subscriptions` + `plan_courses`.
- [x] **Reversão Visual de Progresso:** Simulação de erro no `upsert` com reversão imediata do checkbox/botão e exibição do alerta de erro.
- [x] **Salvamento de Anotações:** Feedback semântico correto (`type: "success"` verde / `type: "error"` vermelho).
- [x] **URL de Curso Inválido (`/cursos/curso-inexistente`):** Exibição da tela "Curso não encontrado" com botão de retorno para `/cursos`.
- [x] **URL de Aula Inválida (`/cursos/matematica-esa/aula/aula-inexistente`):** Exibição da tela "Aula não encontrada" com botão de retorno para a trilha do curso.

---

## 4. Pendências Não Bloqueadoras
- **Upload de Vídeos Finais:** Cursos com embeds temporários de demonstração enquanto a produção de vídeo com animações Manim é processada.
- **Upload de PDFs:** Estrutura pronta com caminhos apontando para `/docs/materiais/*.pdf`.

---

## 5. Resultado Final dos Critérios de Aceite

| Critério de Aceite do Bloco 2 | Status | Evidência |
| :--- | :---: | :--- |
| RLS de lessons com autorização por plano e preview | 🟢 Aprovado | `003_courses_modules_lessons.sql` (`lessons_by_plan`) |
| Tratamento de erro em `user_progress` com reversão | 🟢 Aprovado | `LessonPlayer.tsx` (desestruturação de `{ error }` e reversão) |
| URLs inválidas com 404 estrito (sem fallbacks) | 🟢 Aprovado | `cursos/[slug]/page.tsx` e `aula/[lessonId]/page.tsx` |
| Dashboard integrado com `user_stats` | 🟢 Aprovado | `dashboard/page.tsx` + `OverviewCards.tsx` |
| Catálogo de cursos filtrável por carreira e edital | 🟢 Aprovado | `cursos/page.tsx` + `CourseCard.tsx` |
| Trilha estruturada em Módulos com Accordion | 🟢 Aprovado | `cursos/[slug]/page.tsx` + `ModuleAccordion.tsx` |
| Compilação limpa sem erros | 🟢 Aprovado | `npm run build` gerando todas as 15 rotas com 0 erros |

---

## 6. Decisão do Gate

**🟡 BLOCO 2 — IMPLEMENTADO E REVISADO (Aguardando Validação Formal do Usuário)**

As correções apontadas pela auditoria independente foram integralmente sanadas no código e no banco. O Bloco 2 permanece com o status **Implementado**, aguardando homologação formal do usuário.
