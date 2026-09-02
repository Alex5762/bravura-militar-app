-- BRAVURA MILITAR — MIGRATION 013: CENTRO TAF V1 FOUNDATION
-- Tabelas canônicas: taf_profiles, taf_tests, taf_criteria, taf_results.
-- Regra: Banco persiste fatos; métricas derivadas (gap, best, latest, trend) são calculadas no Domain.

-- 1. PERFIS DE TAF POR CONCURSO E GÊNERO
CREATE TABLE IF NOT EXISTS public.taf_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_exam TEXT NOT NULL CHECK (target_exam IN ('ESA', 'EsPCEx', 'EEAr', 'PM', 'CBM', 'GERAL')),
    gender TEXT NOT NULL CHECK (gender IN ('masculino', 'feminino', 'unissex')),
    name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (target_exam, gender)
);

-- 2. TESTES FÍSICOS DO PERFIL
CREATE TABLE IF NOT EXISTS public.taf_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES public.taf_profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('corrida', 'flexao', 'abdominal', 'barra', 'natacao', 'salto', 'outro')),
    metric_type TEXT NOT NULL CHECK (metric_type IN ('repetitions', 'distance', 'time')),
    unit TEXT NOT NULL CHECK (unit IN ('repetitions', 'meters', 'seconds')),
    direction TEXT NOT NULL CHECK (direction IN ('minimum', 'maximum')), -- minimum: maior valor é melhor; maximum: menor valor é melhor
    order_index INT NOT NULL DEFAULT 0,
    attempts_allowed INT NOT NULL DEFAULT 2,
    execution_instructions TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. CRITÉRIOS OFICIAIS DO EDITAL
CREATE TABLE IF NOT EXISTS public.taf_criteria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_id UUID NOT NULL REFERENCES public.taf_tests(id) ON DELETE CASCADE,
    target_value NUMERIC NOT NULL CHECK (target_value >= 0),
    min_value NUMERIC,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (test_id)
);

-- 4. RESULTADOS REGISTRADOS (HISTÓRICO APPEND-ONLY)
CREATE TABLE IF NOT EXISTS public.taf_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    test_id UUID NOT NULL REFERENCES public.taf_tests(id) ON DELETE CASCADE,
    value NUMERIC NOT NULL CHECK (value >= 0),
    attempt_number INT NOT NULL DEFAULT 1 CHECK (attempt_number >= 1),
    source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'official')),
    notes TEXT,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ÍNDICES
CREATE INDEX IF NOT EXISTS idx_taf_profiles_exam_gender ON public.taf_profiles(target_exam, gender);
CREATE INDEX IF NOT EXISTS idx_taf_tests_profile ON public.taf_tests(profile_id, order_index ASC);
CREATE INDEX IF NOT EXISTS idx_taf_criteria_test ON public.taf_criteria(test_id);
CREATE INDEX IF NOT EXISTS idx_taf_results_user_test ON public.taf_results(user_id, test_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_taf_results_recorded_at ON public.taf_results(recorded_at DESC);

-- RLS
ALTER TABLE public.taf_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taf_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taf_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taf_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "taf_profiles_read_all" ON public.taf_profiles
    FOR SELECT USING (true);

CREATE POLICY "taf_tests_read_all" ON public.taf_tests
    FOR SELECT USING (true);

CREATE POLICY "taf_criteria_read_all" ON public.taf_criteria
    FOR SELECT USING (true);

CREATE POLICY "taf_results_read_own" ON public.taf_results
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "taf_results_insert_own" ON public.taf_results
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "taf_results_delete_own" ON public.taf_results
    FOR DELETE USING (auth.uid() = user_id);

-- SEED DE PERFIS E CRITÉRIOS MILITARES OFICIAIS

-- 1. ESA - Masculino
INSERT INTO public.taf_profiles (id, target_exam, gender, name, description)
VALUES ('77777777-7777-7777-7777-777777777701', 'ESA', 'masculino', 'ESA — Masculino', 'Exame de Aptidão Física Oficial da ESA para candidatos do sexo masculino.')
ON CONFLICT (target_exam, gender) DO NOTHING;

INSERT INTO public.taf_tests (id, profile_id, name, category, metric_type, unit, direction, order_index, attempts_allowed, execution_instructions)
VALUES
('88888888-8888-8888-8888-888888888801', '77777777-7777-7777-7777-777777777701', 'Corrida de 12 Minutos', 'corrida', 'distance', 'meters', 'minimum', 1, 2, 'Percorrer a maior distância possível em pista de atletismo ou terreno plano no tempo de 12 minutos.'),
('88888888-8888-8888-8888-888888888802', '77777777-7777-7777-7777-777777777701', 'Flexão de Braços no Solo', 'flexao', 'repetitions', 'repetitions', 'minimum', 2, 2, 'Executar repetições contínuas com corpo alinhado, peito próximo ao solo e extensão total dos cotovelos.'),
('88888888-8888-8888-8888-888888888803', '77777777-7777-7777-7777-777777777701', 'Abdominal Supra (Curva)', 'abdominal', 'repetitions', 'repetitions', 'minimum', 3, 2, 'Executar flexões abdominais com mãos cruzadas sobre o peito e flexão dos joelhos em 90 graus no tempo de 1 minuto.'),
('88888888-8888-8888-8888-888888888804', '77777777-7777-7777-7777-777777777701', 'Flexão na Barra Fixa', 'barra', 'repetitions', 'repetitions', 'minimum', 4, 2, 'Pegada pronação (palmas para frente), queixo ultrapassando a barra e extensão completa dos braços na descida.')
ON CONFLICT DO NOTHING;

INSERT INTO public.taf_criteria (test_id, target_value, description)
VALUES
('88888888-8888-8888-8888-888888888801', 2450, 'Mínimo de 2.450 metros em 12 minutos'),
('88888888-8888-8888-8888-888888888802', 21, 'Mínimo de 21 repetições corretas'),
('88888888-8888-8888-8888-888888888803', 30, 'Mínimo de 30 repetições em 1 minuto'),
('88888888-8888-8888-8888-888888888804', 3, 'Mínimo de 3 repetições completas')
ON CONFLICT (test_id) DO NOTHING;

-- 2. ESA - Feminino
INSERT INTO public.taf_profiles (id, target_exam, gender, name, description)
VALUES ('77777777-7777-7777-7777-777777777702', 'ESA', 'feminino', 'ESA — Feminino', 'Exame de Aptidão Física Oficial da ESA para candidatas do sexo feminino.')
ON CONFLICT (target_exam, gender) DO NOTHING;

INSERT INTO public.taf_tests (id, profile_id, name, category, metric_type, unit, direction, order_index, attempts_allowed, execution_instructions)
VALUES
('88888888-8888-8888-8888-888888888805', '77777777-7777-7777-7777-777777777702', 'Corrida de 12 Minutos', 'corrida', 'distance', 'meters', 'minimum', 1, 2, 'Percorrer a maior distância possível em 12 minutos.'),
('88888888-8888-8888-8888-888888888806', '77777777-7777-7777-7777-777777777702', 'Flexão de Braços no Solo (com apoio de joelhos)', 'flexao', 'repetitions', 'repetitions', 'minimum', 2, 2, 'Executar repetições com apoio de joelhos no solo.'),
('88888888-8888-8888-8888-888888888807', '77777777-7777-7777-7777-777777777702', 'Abdominal Supra', 'abdominal', 'repetitions', 'repetitions', 'minimum', 3, 2, 'Executar flexões abdominais no tempo de 1 minuto.'),
('88888888-8888-8888-8888-888888888808', '77777777-7777-7777-7777-777777777702', 'Isometria na Barra Fixa', 'barra', 'time', 'seconds', 'minimum', 4, 2, 'Sustentação na barra fixa com queixo acima da barra.')
ON CONFLICT DO NOTHING;

INSERT INTO public.taf_criteria (test_id, target_value, description)
VALUES
('88888888-8888-8888-8888-888888888805', 2100, 'Mínimo de 2.100 metros em 12 minutos'),
('88888888-8888-8888-8888-888888888806', 12, 'Mínimo de 12 repetições com apoio de joelhos'),
('88888888-8888-8888-8888-888888888807', 27, 'Mínimo de 27 repetições em 1 minuto'),
('88888888-8888-8888-8888-888888888808', 10, 'Mínimo de 10 segundos em suspensão isométrica')
ON CONFLICT (test_id) DO NOTHING;

-- 3. EsPCEx - Geral / Masculino
INSERT INTO public.taf_profiles (id, target_exam, gender, name, description)
VALUES ('77777777-7777-7777-7777-777777777703', 'EsPCEx', 'masculino', 'EsPCEx — Masculino', 'Exame de Aptidão Física Oficial da EsPCEx para candidatos do sexo masculino.')
ON CONFLICT (target_exam, gender) DO NOTHING;

INSERT INTO public.taf_tests (id, profile_id, name, category, metric_type, unit, direction, order_index, attempts_allowed, execution_instructions)
VALUES
('88888888-8888-8888-8888-888888888809', '77777777-7777-7777-7777-777777777703', 'Corrida de 12 Minutos', 'corrida', 'distance', 'meters', 'minimum', 1, 2, 'Percorrer a maior distância possível em 12 minutos.'),
('88888888-8888-8888-8888-888888888810', '77777777-7777-7777-7777-777777777703', 'Flexão de Braços', 'flexao', 'repetitions', 'repetitions', 'minimum', 2, 2, 'Executar repetições contínuas de flexão de braço no solo.'),
('88888888-8888-8888-8888-888888888811', '77777777-7777-7777-7777-777777777703', 'Abdominal Supra', 'abdominal', 'repetitions', 'repetitions', 'minimum', 3, 2, 'Executar flexões abdominais no tempo de 1 minuto.'),
('88888888-8888-8888-8888-888888888812', '77777777-7777-7777-7777-777777777703', 'Flexão na Barra Fixa', 'barra', 'repetitions', 'repetitions', 'minimum', 4, 2, 'Flexão na barra fixa com pegada pronação.')
ON CONFLICT DO NOTHING;

INSERT INTO public.taf_criteria (test_id, target_value, description)
VALUES
('88888888-8888-8888-8888-888888888809', 2450, 'Mínimo de 2.450 metros em 12 minutos'),
('88888888-8888-8888-8888-888888888810', 21, 'Mínimo de 21 repetições corretas'),
('88888888-8888-8888-8888-888888888811', 30, 'Mínimo de 30 repetições em 1 minuto'),
('88888888-8888-8888-8888-888888888812', 3, 'Mínimo de 3 repetições completas')
ON CONFLICT (test_id) DO NOTHING;

-- 4. EEAr - Geral / Masculino
INSERT INTO public.taf_profiles (id, target_exam, gender, name, description)
VALUES ('77777777-7777-7777-7777-777777777704', 'EEAr', 'masculino', 'EEAr — Masculino', 'Exame de Aptidão Física Oficial da EEAr (FAB).')
ON CONFLICT (target_exam, gender) DO NOTHING;

INSERT INTO public.taf_tests (id, profile_id, name, category, metric_type, unit, direction, order_index, attempts_allowed, execution_instructions)
VALUES
('88888888-8888-8888-8888-888888888813', '77777777-7777-7777-7777-777777777704', 'Corrida de 12 Minutos', 'corrida', 'distance', 'meters', 'minimum', 1, 2, 'Corrida de 12 minutos em pista de atletismo.'),
('88888888-8888-8888-8888-888888888814', '77777777-7777-7777-7777-777777777704', 'Flexão de Braços', 'flexao', 'repetitions', 'repetitions', 'minimum', 2, 2, 'Flexão de braços no solo.'),
('88888888-8888-8888-8888-888888888815', '77777777-7777-7777-7777-777777777704', 'Abdominal', 'abdominal', 'repetitions', 'repetitions', 'minimum', 3, 2, 'Abdominal no tempo de 1 minuto.')
ON CONFLICT DO NOTHING;

INSERT INTO public.taf_criteria (test_id, target_value, description)
VALUES
('88888888-8888-8888-8888-888888888813', 2250, 'Mínimo de 2.250 metros em 12 minutos'),
('88888888-8888-8888-8888-888888888814', 21, 'Mínimo de 21 repetições corretas'),
('88888888-8888-8888-8888-888888888815', 38, 'Mínimo de 38 repetições em 1 minuto')
ON CONFLICT (test_id) DO NOTHING;

-- 5. Polícia Militar (PM) - Masculino
INSERT INTO public.taf_profiles (id, target_exam, gender, name, description)
VALUES ('77777777-7777-7777-7777-777777777705', 'PM', 'masculino', 'Polícia Militar — Masculino', 'Teste de Aptidão Física Oficial da Polícia Militar.')
ON CONFLICT (target_exam, gender) DO NOTHING;

INSERT INTO public.taf_tests (id, profile_id, name, category, metric_type, unit, direction, order_index, attempts_allowed, execution_instructions)
VALUES
('88888888-8888-8888-8888-888888888816', '77777777-7777-7777-7777-777777777705', 'Corrida de 12 Minutos', 'corrida', 'distance', 'meters', 'minimum', 1, 2, 'Corrida contínua de 12 minutos em terreno plano.'),
('88888888-8888-8888-8888-888888888817', '77777777-7777-7777-7777-777777777705', 'Flexão na Barra Fixa', 'barra', 'repetitions', 'repetitions', 'minimum', 2, 2, 'Flexão na barra fixa com pegada em pronação.'),
('88888888-8888-8888-8888-888888888818', '77777777-7777-7777-7777-777777777705', 'Abdominal Tipo Remador', 'abdominal', 'repetitions', 'repetitions', 'minimum', 3, 2, 'Executar repetições de abdominal remador em 1 minuto.'),
('88888888-8888-8888-8888-888888888819', '77777777-7777-7777-7777-777777777705', 'Corrida de 50 Metros', 'corrida', 'time', 'seconds', 'maximum', 4, 2, 'Tiro de velocidade de 50 metros rasos.')
ON CONFLICT DO NOTHING;

INSERT INTO public.taf_criteria (test_id, target_value, description)
VALUES
('88888888-8888-8888-8888-888888888816', 2200, 'Mínimo de 2.200 metros em 12 minutos'),
('88888888-8888-8888-8888-888888888817', 3, 'Mínimo de 3 repetições completas'),
('88888888-8888-8888-8888-888888888818', 32, 'Mínimo de 32 repetições em 1 minuto'),
('88888888-8888-8888-8888-888888888819', 8.5, 'Máximo de 8,50 segundos no tiro de 50m')
ON CONFLICT (test_id) DO NOTHING;

-- 6. Corpo de Bombeiros Militar (CBM) - Masculino
INSERT INTO public.taf_profiles (id, target_exam, gender, name, description)
VALUES ('77777777-7777-7777-7777-777777777706', 'CBM', 'masculino', 'Corpo de Bombeiros Militar — Masculino', 'Teste de Aptidão Física Oficial do Corpo de Bombeiros Militar.')
ON CONFLICT (target_exam, gender) DO NOTHING;

INSERT INTO public.taf_tests (id, profile_id, name, category, metric_type, unit, direction, order_index, attempts_allowed, execution_instructions)
VALUES
('88888888-8888-8888-8888-888888888820', '77777777-7777-7777-7777-777777777706', 'Corrida de 12 Minutos', 'corrida', 'distance', 'meters', 'minimum', 1, 2, 'Corrida de 12 minutos.'),
('88888888-8888-8888-8888-888888888821', '77777777-7777-7777-7777-777777777706', 'Natação 50 Metros', 'natacao', 'time', 'seconds', 'maximum', 2, 2, 'Natação estilo livre em piscina de 25m ou 50m.'),
('88888888-8888-8888-8888-888888888822', '77777777-7777-7777-7777-777777777706', 'Flexão na Barra Fixa', 'barra', 'repetitions', 'repetitions', 'minimum', 3, 2, 'Flexão na barra fixa com pegada em pronação.'),
('88888888-8888-8888-8888-888888888823', '77777777-7777-7777-7777-777777777706', 'Abdominal Remador', 'abdominal', 'repetitions', 'repetitions', 'minimum', 4, 2, 'Abdominal remador em 1 minuto.')
ON CONFLICT DO NOTHING;

INSERT INTO public.taf_criteria (test_id, target_value, description)
VALUES
('88888888-8888-8888-8888-888888888820', 2400, 'Mínimo de 2.400 metros em 12 minutos'),
('88888888-8888-8888-8888-888888888821', 60, 'Máximo de 60 segundos nos 50 metros nado livre'),
('88888888-8888-8888-8888-888888888822', 3, 'Mínimo de 3 repetições completas'),
('88888888-8888-8888-8888-888888888823', 35, 'Mínimo de 35 repetições em 1 minuto')
ON CONFLICT (test_id) DO NOTHING;

-- 7. Perfil Geral Padrão
INSERT INTO public.taf_profiles (id, target_exam, gender, name, description)
VALUES ('77777777-7777-7777-7777-777777777700', 'GERAL', 'unissex', 'TAF Geral — Referência Militar', 'Perfil de referência geral para carreiras militares e policiais.')
ON CONFLICT (target_exam, gender) DO NOTHING;

INSERT INTO public.taf_tests (id, profile_id, name, category, metric_type, unit, direction, order_index, attempts_allowed, execution_instructions)
VALUES
('88888888-8888-8888-8888-888888888800', '77777777-7777-7777-7777-777777777700', 'Corrida de 12 Minutos', 'corrida', 'distance', 'meters', 'minimum', 1, 2, 'Corrida de 12 minutos em terreno plano.'),
('88888888-8888-8888-8888-888888888891', '77777777-7777-7777-7777-777777777700', 'Flexão de Braços', 'flexao', 'repetitions', 'repetitions', 'minimum', 2, 2, 'Flexão de braços no solo.'),
('88888888-8888-8888-8888-888888888892', '77777777-7777-7777-7777-777777777700', 'Abdominal', 'abdominal', 'repetitions', 'repetitions', 'minimum', 3, 2, 'Abdominal no tempo de 1 minuto.'),
('88888888-8888-8888-8888-888888888893', '77777777-7777-7777-7777-777777777700', 'Barra Fixa', 'barra', 'repetitions', 'repetitions', 'minimum', 4, 2, 'Flexão na barra fixa.')
ON CONFLICT DO NOTHING;

INSERT INTO public.taf_criteria (test_id, target_value, description)
VALUES
('88888888-8888-8888-8888-888888888800', 2400, 'Meta de 2.400 metros em 12 minutos'),
('88888888-8888-8888-8888-888888888891', 25, 'Meta de 25 repetições'),
('88888888-8888-8888-8888-888888888892', 30, 'Meta de 30 repetições'),
('88888888-8888-8888-8888-888888888893', 3, 'Meta de 3 repetições')
ON CONFLICT (test_id) DO NOTHING;
