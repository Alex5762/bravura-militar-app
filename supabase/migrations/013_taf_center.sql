-- BRAVURA MILITAR — MIGRATION 013: CENTRO TAF V1 (SCHEMA CANÔNICO LIVE)
-- Projeto Supabase: xihrsemucgkaunpanxuv
-- NOTA DE AUDITORIA: Este arquivo documenta o schema canônico LIVE já existente no banco.
-- Não execute novamente sobre o banco live para evitar conflitos de DDL.
-- Sem seeds presumidos; critérios oficiais serão populados exclusivamente com provenance formal.

-- 1. PERFIS DE TAF
CREATE TABLE IF NOT EXISTS public.taf_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_exam TEXT NOT NULL,
    edital TEXT,
    profile_name TEXT NOT NULL,
    sex TEXT NOT NULL,
    category TEXT,
    age_min INT,
    age_max INT,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. TESTES FÍSICOS DO PERFIL
CREATE TABLE IF NOT EXISTS public.taf_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    taf_profile_id UUID NOT NULL REFERENCES public.taf_profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    metric_type TEXT NOT NULL CHECK (metric_type IN ('repetitions', 'distance', 'time')),
    unit TEXT NOT NULL CHECK (unit IN ('repetitions', 'meters', 'seconds')),
    attempts_allowed INT NOT NULL DEFAULT 2,
    time_limit_seconds INT,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. CRITÉRIOS OFICIAIS
CREATE TABLE IF NOT EXISTS public.taf_criteria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    taf_test_id UUID NOT NULL REFERENCES public.taf_tests(id) ON DELETE CASCADE,
    minimum_value NUMERIC,
    maximum_value NUMERIC,
    direction TEXT NOT NULL CHECK (direction IN ('minimum', 'maximum')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. RESULTADOS REGISTRADOS (HISTÓRICO APPEND-ONLY)
CREATE TABLE IF NOT EXISTS public.taf_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    taf_test_id UUID NOT NULL REFERENCES public.taf_tests(id) ON DELETE CASCADE,
    attempt_number INT NOT NULL DEFAULT 1 CHECK (attempt_number >= 1),
    value NUMERIC NOT NULL CHECK (value >= 0),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'watch', 'external_app', 'official_test')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ÍNDICES
CREATE INDEX IF NOT EXISTS idx_taf_profiles_exam_sex ON public.taf_profiles(target_exam, sex);
CREATE INDEX IF NOT EXISTS idx_taf_tests_profile ON public.taf_tests(taf_profile_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_taf_criteria_test ON public.taf_criteria(taf_test_id);
CREATE INDEX IF NOT EXISTS idx_taf_results_user_test ON public.taf_results(user_id, taf_test_id, recorded_at DESC);

-- SEGURANÇA E POLÍTICAS RLS
ALTER TABLE public.taf_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taf_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taf_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taf_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "taf_profiles_read_all"
    ON public.taf_profiles FOR SELECT
    USING (true);

CREATE POLICY "taf_tests_read_all"
    ON public.taf_tests FOR SELECT
    USING (true);

CREATE POLICY "taf_criteria_read_all"
    ON public.taf_criteria FOR SELECT
    USING (true);

CREATE POLICY "taf_results_user_isolation"
    ON public.taf_results FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
