---
name: postgresql-supabase-best-practices
description: "Boas práticas de PostgreSQL 15, Row Level Security (RLS), Triggers PL/pgSQL e Migrations no Supabase"
risk: low
source: "Bravura Militar Architecture & PostgreSQL Best Practices"
---

# PostgreSQL & Supabase Best Practices — Bravura Militar

## 1. Princípios de Banco de Dados
1. **Segurança por Padrão (RLS):** Toda tabela criada no schema `public` DEVE ter Row Level Security habilitado imediatamente (`ALTER TABLE public.<table> ENABLE ROW LEVEL SECURITY;`).
2. **Isolamento de Aluno:** O aluno só pode visualizar e modificar registros vinculados ao seu próprio `auth.uid() = user_id` ou `auth.uid() = id`.
3. **Desempenho com Triggers:** Agregações frequentes (questões respondidas, taxa de acerto, horas de estudo) não devem ser calculadas com `COUNT(*)` no momento do render, e sim mantidas atualizadas na tabela `public.user_stats` via Triggers automáticos.

---

## 2. Padrões de Políticas RLS (Row Level Security)

### A. Tabela de Usuários / Perfis
```sql
CREATE POLICY "users_read_own" ON public.users 
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "users_update_own" ON public.users 
    FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "users_insert_own" ON public.users 
    FOR INSERT WITH CHECK (auth.uid() = id);
```

### B. Conteúdos Públicos / Cursos Ativos
```sql
CREATE POLICY "courses_read_published" ON public.courses 
    FOR SELECT USING (is_published = true);

CREATE POLICY "plans_read_active" ON public.plans 
    FOR SELECT USING (is_active = true);
```

### C. Acesso por Plano de Assinatura
```sql
CREATE POLICY "lessons_by_plan" ON public.lessons
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM modules m
            JOIN courses c ON c.id = m.course_id
            JOIN plan_courses pc ON pc.course_id = c.id
            JOIN subscriptions s ON s.plan_id = pc.plan_id
            WHERE m.id = lessons.module_id
              AND s.user_id = auth.uid()
              AND s.status = 'active'
        )
        OR is_free_preview = true
    );
```

---

## 3. Triggers & Funções PL/pgSQL
- Funções de sincronização ou triggers que manipulam tabelas protegidas devem ser declaradas como `SECURITY DEFINER` e configurar `SET search_path = public`.
- Exemplo: `handle_new_user()` sincronizando `auth.users` com `public.users` e `public.user_stats`.

---

## 4. Migrations & Versionamento
- Toda alteração estrutural deve ser registrada em `supabase/migrations/` com prefixo numérico sequencial (ex: `001_initial_schema.sql`, `002_user_sync_and_target_exam.sql`).
- As migrations devem ser idempotentes (`IF NOT EXISTS`, `ON CONFLICT DO NOTHING`).
