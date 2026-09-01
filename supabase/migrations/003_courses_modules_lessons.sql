-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 003: COURSES, MODULES, LESSONS & PROGRESS
-- Conforme especificado na Seção 4 e 5 de docs/ARCHITECTURE.md
-- ==============================================================================

-- 1. Tabela de Módulos
CREATE TABLE IF NOT EXISTS public.modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    sort_order INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(course_id, slug)
);

-- 2. Tabela de Aulas (Lessons)
CREATE TABLE IF NOT EXISTS public.lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    type TEXT DEFAULT 'video' CHECK (type IN ('video', 'text', 'pdf', 'exercise')),
    video_url TEXT,
    content_html TEXT,
    pdf_url TEXT,
    duration_seconds INT DEFAULT 0 NOT NULL,
    sort_order INT DEFAULT 0 NOT NULL,
    is_free_preview BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(module_id, slug)
);

-- 3. Tabela de Progresso do Aluno por Aula
CREATE TABLE IF NOT EXISTS public.user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    completed BOOLEAN DEFAULT false NOT NULL,
    watch_seconds INT DEFAULT 0 NOT NULL,
    notes TEXT,
    completed_at TIMESTAMP WITH TIME ZONE,
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, lesson_id)
);

-- 4. Índices de Performance
CREATE INDEX IF NOT EXISTS idx_modules_course_order ON public.modules(course_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_lessons_module_order ON public.lessons(module_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_lesson ON public.user_progress(user_id, lesson_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_completed ON public.user_progress(user_id, completed);

-- 5. Row Level Security (RLS)
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- Políticas de Módulos: visualização para cursos publicados
CREATE POLICY "modules_read_published" ON public.modules
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.courses c
            WHERE c.id = modules.course_id
              AND c.is_published = true
        )
    );

-- Políticas de Aulas: autorização restrita exigindo curso publicado (c.is_published = true) e (degustação gratuita OU plano ativo)
DROP POLICY IF EXISTS "lessons_read_published" ON public.lessons;
DROP POLICY IF EXISTS "lessons_by_plan" ON public.lessons;

CREATE POLICY "lessons_by_plan" ON public.lessons
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.modules m
            JOIN public.courses c ON c.id = m.course_id
            WHERE m.id = lessons.module_id
              AND c.is_published = true
              AND (
                  lessons.is_free_preview = true
                  OR EXISTS (
                      SELECT 1 FROM public.plan_courses pc
                      JOIN public.subscriptions s ON s.plan_id = pc.plan_id
                      WHERE pc.course_id = c.id
                        AND s.user_id = auth.uid()
                        AND s.status = 'active'
                  )
              )
        )
    );

-- Políticas de Progresso: Aluno só visualiza, insere e atualiza o próprio progresso
CREATE POLICY "progress_read_own" ON public.user_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "progress_insert_own" ON public.user_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "progress_update_own" ON public.user_progress
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 5.1 Trigger para atualização automática de estatísticas em public.user_stats
CREATE OR REPLACE FUNCTION public.handle_user_progress_update()
RETURNS trigger AS $$
DECLARE
    v_duration INT := 0;
BEGIN
    -- Busca a duração da aula concluída
    SELECT COALESCE(duration_seconds, 0) INTO v_duration
    FROM public.lessons
    WHERE id = NEW.lesson_id;

    -- Atualiza user_stats com tempo de estudo e última atividade
    INSERT INTO public.user_stats (user_id, total_study_seconds, last_activity_at, updated_at)
    VALUES (
        NEW.user_id,
        CASE WHEN NEW.completed THEN v_duration ELSE 0 END,
        timezone('utc'::text, now()),
        timezone('utc'::text, now())
    )
    ON CONFLICT (user_id) DO UPDATE SET
        total_study_seconds = CASE 
            WHEN NEW.completed AND NOT COALESCE(OLD.completed, false) THEN user_stats.total_study_seconds + v_duration
            ELSE user_stats.total_study_seconds
        END,
        last_activity_at = timezone('utc'::text, now()),
        updated_at = timezone('utc'::text, now());

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_user_progress_changed ON public.user_progress;
CREATE TRIGGER on_user_progress_changed
    AFTER INSERT OR UPDATE ON public.user_progress
    FOR EACH ROW EXECUTE FUNCTION public.handle_user_progress_update();

-- ==============================================================================
-- 6. SEED DATA OFICIAL (Cursos, Módulos e Aulas Iniciais)
-- ==============================================================================

-- 6.1 Inserção de Cursos das 5 Carreiras Foco
INSERT INTO public.courses (id, name, slug, category, description, cover_image_url, target_exam, total_lessons, is_published, sort_order)
VALUES
    ('11111111-1111-1111-1111-111111111101', 'Matemática Essencial & Militar para ESA', 'matematica-esa', 'forcas_armadas', 'Curso completo de Matemática Teórica e Prática focado no edital da Escola de Sargentos das Armas.', '/images/courses/math-esa.jpg', 'ESA', 6, true, 1),
    ('11111111-1111-1111-1111-111111111102', 'Língua Portuguesa & Redação para EsPCEx', 'portugues-espcex', 'forcas_armadas', 'Gramática, interpretação de texto e estilística voltadas para a banca da Escola Preparatória de Cadetes do Exército.', '/images/courses/portugues-espcex.jpg', 'EsPCEx', 5, true, 2),
    ('11111111-1111-1111-1111-111111111103', 'Física & Matemática para EEAr', 'fisica-matematica-eear', 'forcas_armadas', 'Mecânica, termodinâmica, ótica e trigonometria intensiva para a Escola de Especialistas de Aeronáutica.', '/images/courses/eear.jpg', 'EEAr', 4, true, 3),
    ('11111111-1111-1111-1111-111111111104', 'Direito Constitucional & Legislação Policial PM', 'direito-pm', 'policiais', 'Noções de Direito Constitucional, Direitos Humanos e Legislação Institucional para concursos de Polícia Militar.', '/images/courses/direito-pm.jpg', 'PM', 4, true, 4),
    ('11111111-1111-1111-1111-111111111105', 'Química, Física e Socorros de Urgência CBM', 'ciencias-cbm', 'bombeiros', 'Termologia, gases, reações químicas e noções de resgate para o Corpo de Bombeiros Militar.', '/images/courses/cbm.jpg', 'CBM', 4, true, 5)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    target_exam = EXCLUDED.target_exam;

-- 6.2 Inserção de Módulos
INSERT INTO public.modules (id, course_id, name, slug, description, sort_order)
VALUES
    -- Módulos ESA
    ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'Módulo 01: Geometria Plana e Espacial', 'geometria-plana-e-espacial', 'Triângulos, polígonos, círculos e sólidos geométricos mais cobrados na ESA.', 1),
    ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111101', 'Módulo 02: Funções e Trigonometria', 'funcoes-e-trigonometria', 'Função afim, quadrática, exponencial, logarítmica e ciclo trigonométrico.', 2),
    
    -- Módulos EsPCEx
    ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111102', 'Módulo 01: Sintaxe da Oração e do Período', 'sintaxe-oracao-periodo', 'Termos essenciais, integrantes e acessórios, orações coordenadas e subordinadas.', 1),
    ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111102', 'Módulo 02: Concordância, Regência e Crase', 'concordancia-regencia-crase', 'Regras essenciais e casos particulares exigidos na prova da EsPCEx.', 2),

    -- Módulos EEAr
    ('22222222-2222-2222-2222-222222222205', '11111111-1111-1111-1111-111111111103', 'Módulo 01: Cinemática e Dinâmica', 'cinematica-e-dinamica', 'MRU, MRUV, Leis de Newton, Trabalho e Energia Mecânica.', 1),

    -- Módulos PM
    ('22222222-2222-2222-2222-222222222206', '11111111-1111-1111-1111-111111111104', 'Módulo 01: Direitos e Garantias Fundamentais (Art. 5º da CF)', 'direitos-garantias-fundamentais', 'Análise aprofundada dos incisos mais cobrados pelas bancas de PM.', 1),

    -- Módulos CBM
    ('22222222-2222-2222-2222-222222222207', '11111111-1111-1111-1111-111111111105', 'Módulo 01: Termologia e Calorimetria', 'termologia-calorimetria', 'Escalas termométricas, propagação de calor e comportamento dos fluidos.', 1)
ON CONFLICT (course_id, slug) DO NOTHING;

-- 6.3 Inserção de Aulas (Lessons)
INSERT INTO public.lessons (id, module_id, title, slug, type, video_url, content_html, pdf_url, duration_seconds, sort_order, is_free_preview)
VALUES
    -- Aulas ESA Módulo 1
    ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', 'Triângulos — Semelhança, Teorema de Pitágoras e Áreas', 'triangulos-semelhanca-pitagoras', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Conceitos Fundamentais</h3><p>O estudo dos triângulos é a espinha dorsal da geometria plana na prova da ESA. Abordaremos semelhança de triângulos (critérios AA, LAL, LLL), relações métricas no triângulo retângulo e fórmulas clássicas de cálculo de área.</p>', '/docs/materiais/geometria-plana-resumo.pdf', 1260, 1, true),
    ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222201', 'Círculos, Circunferências e Polígonos Regulares', 'circulos-circunferencias-poligonos', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Ângulos na Circunferência e Relações Métricas</h3><p>Propriedades das cordas, secantes, tangentes e cálculo da área de coroas e setores circulares.</p>', '/docs/materiais/circunferencia-esa.pdf', 1440, 2, false),
    ('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222201', 'Geometria Espacial — Prismas, Pirâmides e Cilindros', 'geometria-espacial-prismas-cilindros', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Volume e Áreas de Sólidos</h3><p>Cálculo de volume e área total de prismas regulares, pirâmides retas e cilindros de revolução.</p>', '/docs/materiais/geometria-espacial-esa.pdf', 1680, 3, false),

    -- Aulas ESA Módulo 2
    ('33333333-3333-3333-3333-333333333304', '22222222-2222-2222-2222-222222222202', 'Função Afim e Quadrática — Vértice, Raízes e Gráficos', 'funcao-afim-quadratica', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Equações e Gráficos de 1º e 2º Grau</h3><p>Identificação de máximos/mínimos em problemas práticos de trajetória militar e otimização.</p>', '/docs/materiais/funcoes-esa.pdf', 1320, 1, false),
    ('33333333-3333-3333-3333-333333333305', '22222222-2222-2222-2222-222222222202', 'Função Exponencial e Logaritmos Essenciais', 'funcao-exponencial-logaritmos', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Propriedades Operatórias de Logaritmos</h3><p>Resolução de equações exponenciais e sistemas logarítmicos presentes nas provas anteriores.</p>', '/docs/materiais/logaritmos-esa.pdf', 1500, 2, false),
    ('33333333-3333-3333-3333-333333333306', '22222222-2222-2222-2222-222222222202', 'Trigonometria no Ciclo e Equações Trigonométricas', 'trigonometria-ciclo-equacoes', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Seno, Cosseno e Tangente</h3><p>Redução ao 1º quadrante, identidades fundamentais e equações trigonométricas elementares.</p>', '/docs/materiais/trigonometria-esa.pdf', 1620, 3, false),

    -- Aulas EsPCEx Módulo 1
    ('33333333-3333-3333-3333-333333333307', '22222222-2222-2222-2222-222222222203', 'Termos Integrantes: Objeto Direto, Indireto e Agente da Passiva', 'termos-integrantes-sintaxe', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Análise Sintática Aprofundada</h3><p>Diferenciação precisa entre complemento nominal e adjunto adnominal na EsPCEx.</p>', '/docs/materiais/sintaxe-espcex.pdf', 1380, 1, true),
    ('33333333-3333-3333-3333-333333333308', '22222222-2222-2222-2222-222222222203', 'Orações Subordinadas Substantivas e Adjetivas', 'oracoes-subordinadas-substantivas-adjetivas', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Valores Semânticos dos Conectivos</h3><p>Identificação do pronome relativo e da conjunção integrante em questões de prova militar.</p>', '/docs/materiais/periodo-composto-espcex.pdf', 1440, 2, false),
    
    -- Aulas EsPCEx Módulo 2
    ('33333333-3333-3333-3333-333333333309', '22222222-2222-2222-2222-222222222204', 'Regência Verbal e Nominal com Casos Especiais', 'regencia-verbal-nominal', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Verbos de Alta Incidência</h3><p>Aspirar, visar, assistir, agradar, obedecer e esquecer/lembrar.</p>', '/docs/materiais/regencia-espcex.pdf', 1200, 1, false),
    ('33333333-3333-3333-3333-333333333310', '22222222-2222-2222-2222-222222222204', 'Crase — Regra Geral, Casos Proibitivos e Especiais', 'crase-regras-gerais-especiais', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Mapeamento Completo da Crase</h3><p>Locuções femininas, pronomes demonstrativos e regras de paralelismo sintático.</p>', '/docs/materiais/crase-espcex.pdf', 1320, 2, false),

    -- Aulas EEAr
    ('33333333-3333-3333-3333-333333333311', '22222222-2222-2222-2222-222222222205', 'Movimento Uniformemente Variado (MRUV) e Gráficos', 'mruv-graficos-eear', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Equação de Torricelli e Aceleração</h3><p>Análise de gráficos v x t e s x t com questões da banca da Aeronáutica.</p>', '/docs/materiais/mruv-eear.pdf', 1380, 1, true),
    ('33333333-3333-3333-3333-333333333312', '22222222-2222-2222-2222-222222222205', 'Leis de Newton e Aplicações em Planos Inclinados', 'leis-de-newton-eear', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Forças de Atrito, Tensão e Normal</h3><p>Diagramas de corpo livre e decomposição de forças em planos com atrito.</p>', '/docs/materiais/dinamica-eear.pdf', 1560, 2, false),

    -- Aulas PM
    ('33333333-3333-3333-3333-333333333313', '22222222-2222-2222-2222-222222222206', 'Direito à Vida, Igualdade, Liberdade e Segurança (Art. 5º)', 'artigo-5-vida-liberdade-pm', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Inviolabilidade Domiciliar e Remédios Constitucionais</h3><p>Habeas Corpus, Mandado de Segurança e prisão em flagrante conforme doutrina militar.</p>', '/docs/materiais/art-5-pm.pdf', 1500, 1, true),
    ('33333333-3333-3333-3333-333333333314', '22222222-2222-2222-2222-222222222206', 'Segurança Pública e Papel Constitucional da PM (Art. 144)', 'artigo-144-seguranca-publica-pm', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Órgãos de Segurança Pública e Competências</h3><p>Polícia Ostensiva, Preservação da Ordem Pública e subordinação aos Governadores.</p>', '/docs/materiais/art-144-pm.pdf', 1260, 2, false),

    -- Aulas CBM
    ('33333333-3333-3333-3333-333333333315', '22222222-2222-2222-2222-222222222207', 'Propagação de Calor: Condução, Convecção e Irradiação', 'propagacao-de-calor-cbm', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Física do Fogo e Termodinâmica para Bombeiros</h3><p>Comportamento térmico dos materiais e dinâmica de propagação de incêndios.</p>', '/docs/materiais/termodinamica-cbm.pdf', 1440, 1, true),
    ('33333333-3333-3333-3333-333333333316', '22222222-2222-2222-2222-222222222207', 'Calor Sensível, Calor Latente e Mudanças de Fase', 'calor-sensivel-latente-cbm', 'video', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '<h3>Equação Fundamental da Calorimetria</h3><p>Cálculo de quantidade de calor necessária para resfriamento e extinção de chamas.</p>', '/docs/materiais/calorimetria-cbm.pdf', 1320, 2, false)
ON CONFLICT (module_id, slug) DO NOTHING;

-- 6.4 Inserção de Planos e Relacionamentos Plan <-> Cursos
INSERT INTO public.plans (id, name, slug, price_cents, description, is_active)
VALUES
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Plano ESA Individual', 'esa', 4700, 'Acesso completo ao preparatório ESA.', true),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Combo Forças Armadas', 'combo-forcas-armadas', 6700, 'Acesso a ESA, EsPCEx e EEAr.', true),
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Acesso Total Todas as Carreiras', 'acesso-total', 8700, 'Acesso a todas as Forças Armadas, PM e Bombeiros.', true)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    price_cents = EXCLUDED.price_cents;

INSERT INTO public.plan_courses (plan_id, course_id)
VALUES
    -- Plano ESA
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111101'),
    -- Combo Forças Armadas (ESA, EsPCEx, EEAr)
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111101'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111102'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111103'),
    -- Acesso Total (Todos os 5 cursos)
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111101'),
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111102'),
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111103'),
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111104'),
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111105')
ON CONFLICT (plan_id, course_id) DO NOTHING;
