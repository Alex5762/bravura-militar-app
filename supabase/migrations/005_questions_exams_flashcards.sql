-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 005: QUESTIONS, EXAMS, ERROR NOTEBOOK & FLASHCARDS
-- Conforme especificado na Seção 4, 5 e 17 de docs/ARCHITECTURE.md
-- ==============================================================================

-- 1. Tabela de Questões (Questions)
CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_exam TEXT NOT NULL CHECK (target_exam IN ('ESA', 'EsPCEx', 'EEAr', 'PM', 'CBM', 'GERAL')),
    subject TEXT NOT NULL CHECK (subject IN ('matematica', 'portugues', 'historia', 'geografia', 'ingles', 'fisica', 'quimica', 'direito', 'geral')),
    topic TEXT NOT NULL,
    difficulty TEXT DEFAULT 'medio' CHECK (difficulty IN ('facil', 'medio', 'dificil')),
    statement TEXT NOT NULL,
    options JSONB NOT NULL, -- Array de strings com 4 ou 5 alternativas
    correct_option_index INT NOT NULL CHECK (correct_option_index >= 0 AND correct_option_index <= 4),
    explanation TEXT NOT NULL, -- Comentário detalhado da banca / professor
    source_exam TEXT NOT NULL, -- Ex: "ESA 2023", "EsPCEx 2022", "EEAr 2024"
    recommended_seconds INT DEFAULT 180 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabela de Sessões de Prova / Simulados (Exam Sessions)
CREATE TABLE IF NOT EXISTS public.exam_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    exam_type TEXT NOT NULL CHECK (exam_type IN ('simulado', 'treino_rapido', 'prova_anterior', 'recuperacao_erros')),
    target_exam TEXT NOT NULL,
    filters JSONB DEFAULT '{}'::jsonb NOT NULL,
    total_questions INT NOT NULL DEFAULT 0,
    correct_count INT NOT NULL DEFAULT 0,
    time_limit_seconds INT DEFAULT 0 NOT NULL, -- 0 = sem tempo limite
    time_spent_seconds INT DEFAULT 0 NOT NULL,
    score_percentage FLOAT DEFAULT 0 NOT NULL,
    status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    finished_at TIMESTAMP WITH TIME ZONE
);

-- 3. Tabela de Respostas do Aluno por Sessão (Exam Answers)
CREATE TABLE IF NOT EXISTS public.exam_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    selected_option INT NOT NULL, -- Índice da alternativa escolhida (0 a 4)
    is_correct BOOLEAN NOT NULL,
    time_spent_seconds INT DEFAULT 0 NOT NULL,
    answered_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(session_id, question_id)
);

-- 4. Tabela do Caderno de Erros Inteligente (Error Notebook)
CREATE TABLE IF NOT EXISTS public.error_notebook (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    times_wrong INT DEFAULT 1 NOT NULL,
    last_wrong_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    resolved BOOLEAN DEFAULT false NOT NULL,
    resolved_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, question_id)
);

-- 5. Tabelas de Flashcards & Decks (Spaced Repetition System / SRS)
CREATE TABLE IF NOT EXISTS public.flashcard_decks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    target_exam TEXT NOT NULL,
    subject TEXT NOT NULL,
    total_cards INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.flashcards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id UUID NOT NULL REFERENCES public.flashcard_decks(id) ON DELETE CASCADE,
    front_text TEXT NOT NULL,
    back_text TEXT NOT NULL,
    explanation TEXT,
    sort_order INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.user_flashcard_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    card_id UUID NOT NULL REFERENCES public.flashcards(id) ON DELETE CASCADE,
    interval_days INT DEFAULT 1 NOT NULL,
    ease_factor FLOAT DEFAULT 2.5 NOT NULL,
    repetitions INT DEFAULT 0 NOT NULL,
    next_review_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    last_reviewed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, card_id)
);

-- ==============================================================================
-- 6. ÍNDICES DE PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_questions_exam_subject ON public.questions(target_exam, subject);
CREATE INDEX IF NOT EXISTS idx_exam_sessions_user_status ON public.exam_sessions(user_id, status);
CREATE INDEX IF NOT EXISTS idx_exam_answers_session ON public.exam_answers(session_id);
CREATE INDEX IF NOT EXISTS idx_error_notebook_user_resolved ON public.error_notebook(user_id, resolved);
CREATE INDEX IF NOT EXISTS idx_flashcards_deck_order ON public.flashcards(deck_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_user_flashcard_review ON public.user_flashcard_progress(user_id, next_review_at);

-- ==============================================================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ==============================================================================
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.error_notebook ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_flashcard_progress ENABLE ROW LEVEL SECURITY;

-- 7.1 Questões: leitura para usuários autenticados
CREATE POLICY "questions_read_auth" ON public.questions
    FOR SELECT USING (auth.role() = 'authenticated');

-- 7.2 Sessões de Prova: usuário só acessa as suas próprias
CREATE POLICY "exam_sessions_user_own" ON public.exam_sessions
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 7.3 Respostas de Prova: restrito a sessões pertencentes ao usuário logado
CREATE POLICY "exam_answers_user_own" ON public.exam_answers
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.exam_sessions es
            WHERE es.id = exam_answers.session_id
              AND es.user_id = auth.uid()
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.exam_sessions es
            WHERE es.id = exam_answers.session_id
              AND es.user_id = auth.uid()
        )
    );

-- 7.4 Caderno de Erros: isolamento total por aluno
CREATE POLICY "error_notebook_user_own" ON public.error_notebook
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 7.5 Decks e Flashcards: leitura para usuários autenticados
CREATE POLICY "flashcard_decks_read_auth" ON public.flashcard_decks
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "flashcards_read_auth" ON public.flashcards
    FOR SELECT USING (auth.role() = 'authenticated');

-- 7.6 Progresso de Flashcards (SRS): isolamento por aluno
CREATE POLICY "flashcard_progress_user_own" ON public.user_flashcard_progress
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- 8. TRIGGERS AUTOMATIZADOS (Agregação em user_stats e Caderno de Erros)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_exam_answer_trigger()
RETURNS trigger AS $$
DECLARE
    v_user_id UUID;
    v_subject TEXT;
BEGIN
    -- Identifica o user_id através da sessão
    SELECT user_id INTO v_user_id
    FROM public.exam_sessions
    WHERE id = NEW.session_id;

    -- Identifica a matéria da questão respondida
    SELECT subject INTO v_subject
    FROM public.questions
    WHERE id = NEW.question_id;

    IF v_user_id IS NOT NULL THEN
        IF TG_OP = 'INSERT' THEN
            -- 1. Inserção de nova resposta: incrementa questões respondidas e acertos
            INSERT INTO public.user_stats (user_id, total_questions_answered, total_correct, last_activity_at, updated_at)
            VALUES (
                v_user_id,
                1,
                CASE WHEN NEW.is_correct THEN 1 ELSE 0 END,
                timezone('utc'::text, now()),
                timezone('utc'::text, now())
            )
            ON CONFLICT (user_id) DO UPDATE SET
                total_questions_answered = user_stats.total_questions_answered + 1,
                total_correct = user_stats.total_correct + CASE WHEN NEW.is_correct THEN 1 ELSE 0 END,
                last_activity_at = timezone('utc'::text, now()),
                updated_at = timezone('utc'::text, now());

        ELSIF TG_OP = 'UPDATE' THEN
            -- 2. Atualização de resposta existente: ajusta acertos sem re-incrementar total_questions_answered
            UPDATE public.user_stats
            SET total_correct = user_stats.total_correct + (CASE WHEN NEW.is_correct THEN 1 ELSE 0 END) - (CASE WHEN OLD.is_correct THEN 1 ELSE 0 END),
                last_activity_at = timezone('utc'::text, now()),
                updated_at = timezone('utc'::text, now())
            WHERE user_id = v_user_id;
        END IF;

        -- 3. Atualiza o Caderno de Erros Inteligente
        IF NOT NEW.is_correct THEN
            -- Errou a questão: adiciona ou incrementa no Caderno de Erros
            INSERT INTO public.error_notebook (user_id, question_id, times_wrong, last_wrong_at, resolved)
            VALUES (v_user_id, NEW.question_id, 1, timezone('utc'::text, now()), false)
            ON CONFLICT (user_id, question_id) DO UPDATE SET
                times_wrong = CASE WHEN TG_OP = 'INSERT' THEN error_notebook.times_wrong + 1 ELSE error_notebook.times_wrong END,
                last_wrong_at = timezone('utc'::text, now()),
                resolved = false,
                resolved_at = NULL;
        ELSE
            -- Acertou a questão: se estava no caderno de erros, marca como resolvida/superada
            UPDATE public.error_notebook
            SET resolved = true,
                resolved_at = timezone('utc'::text, now())
            WHERE user_id = v_user_id
              AND question_id = NEW.question_id
              AND resolved = false;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_exam_answer_changed ON public.exam_answers;
CREATE TRIGGER on_exam_answer_changed
    AFTER INSERT OR UPDATE ON public.exam_answers
    FOR EACH ROW EXECUTE FUNCTION public.handle_exam_answer_trigger();

-- ==============================================================================
-- 9. SEED DATA OFICIAL — QUESTÕES REAIS DAS BANCAS MILITARES
-- ==============================================================================

INSERT INTO public.questions (id, target_exam, subject, topic, difficulty, statement, options, correct_option_index, explanation, source_exam, recommended_seconds)
VALUES
    -- Questão 1 (ESA - Matemática)
    ('44444444-4444-4444-4444-444444444401', 'ESA', 'matematica', 'Geometria Espacial', 'medio', 
    'Um prisma reto de base triangular regular tem altura igual a 10 cm e aresta da base medindo 4 cm. O volume desse prisma, em cm³, é igual a:', 
    '["20√3", "40√3", "60√3", "80√3", "100√3"]'::jsonb, 
    1, 
    'A base é um triângulo equilátero de lado L = 4 cm. A área da base é dada por A_base = (L² * √3) / 4 = (16 * √3) / 4 = 4√3 cm². O volume de um prisma é V = A_base * Altura = 4√3 * 10 = 40√3 cm³. Alternativa correta: B.', 
    'ESA 2023', 180),

    -- Questão 2 (ESA - Matemática)
    ('44444444-4444-4444-4444-444444444402', 'ESA', 'matematica', 'Funções e Vértice da Parábola', 'medio', 
    'A trajetória de um projétil disparado por um morteiro militar é dada pela função h(t) = -5t² + 40t, onde h é a altura em metros e t é o tempo em segundos. A altura máxima atingida pelo projétil é:', 
    '["60 m", "70 m", "80 m", "90 m", "100 m"]'::jsonb, 
    2, 
    'A altura máxima ocorre no vértice da parábola. O tempo t_v é dado por -b / (2a) = -40 / (2 * -5) = -40 / -10 = 4 s. Substituindo na função: h(4) = -5(4)² + 40(4) = -5(16) + 160 = -80 + 160 = 80 metros. Alternativa correta: C.', 
    'ESA 2022', 180),

    -- Questão 3 (ESA - Português)
    ('44444444-4444-4444-4444-444444444403', 'ESA', 'portugues', 'Sintaxe e Termos Integrantes', 'facil', 
    'Assinale a alternativa em que o termo destacado funciona como OBJETO INDIRETO:', 
    '["O sargento convocou os recrutas.", "O capitão obedeceu às ordens superiores.", "Eles admiram a disciplina militar.", "O soldado limpou o fuzil com cuidado.", "O tenente recebeu o relatório diário."]'::jsonb, 
    1, 
    'O verbo "obedecer" é transitivo indireto e rege a preposição "a" (obedecer a algo/alguém). Em "obedeceu às ordens", temos a fusão da preposição "a" com o artigo "as", constituindo Objeto Indireto. Nos outros casos temos verbos transitivos diretos com objeto direto. Alternativa: B.', 
    'ESA 2023', 120),

    -- Questão 4 (ESA - História do Brasil)
    ('44444444-4444-4444-4444-444444444404', 'ESA', 'historia', 'Guerra do Paraguai', 'medio', 
    'O maior conflito armado internacional da América do Sul ocorreu entre 1864 e 1870. A Tríplice Aliança foi formada por:', 
    '["Brasil, Argentina e Uruguai", "Brasil, Chile e Argentina", "Argentina, Paraguai e Bolívia", "Brasil, Paraguai e Uruguai", "Uruguai, Bolívia e Peru"]'::jsonb, 
    0, 
    'A Tríplice Aliança foi firmada pelo Tratado Secreto em maio de 1865 entre o Império do Brasil, a Confederação Argentina e a República Oriental do Uruguai, visando combater as forças paraguaias lideradas por Solano López. Alternativa correta: A.', 
    'ESA 2021', 120),

    -- Questão 5 (EsPCEx - Português)
    ('44444444-4444-4444-4444-444444444405', 'EsPCEx', 'portugues', 'Crase e Regência', 'dificil', 
    'Assinale a opção em que o uso do acento grave indicativo de crase é OBRIGATÓRIO:', 
    '["O pelotão marchou a passos firmes durante a noite.", "Ele se referia àquela missão de reconhecimento na fronteira.", "Os cadetes voltaram a estudar logo após o toque de alvorada.", "O comandante falou a todas as tropas reunidas no pátio.", "Chegamos a uma conclusão satisfatória sobre o exercício."]'::jsonb, 
    1, 
    'O verbo "referir-se" é transitivo indireto e exige a preposição "a". Diante do pronome demonstrativo "aquela", ocorre a fusão da preposição "a" com a letra inicial do pronome ("a" + "aquela" = "àquela"), tornando a crase obrigatória. Não ocorre crase antes de verbo ("a estudar"), antes de pronomes indefinidos ("a todas") ou antes de artigos indefinidos ("a uma"). Alternativa: B.', 
    'EsPCEx 2023', 180),

    -- Questão 6 (EsPCEx - Física)
    ('44444444-4444-4444-4444-444444444406', 'EsPCEx', 'fisica', 'Dinâmica e Atrito', 'dificil', 
    'Um bloco de massa m = 10 kg repousa sobre um plano inclinado de 30° com a horizontal. Sabendo que g = 10 m/s², sen 30° = 0,5 e cos 30° = 0,86, o coeficiente de atrito estático mínimo necessário para manter o bloco em equilíbrio é aproximadamente:', 
    '["0,35", "0,42", "0,58", "0,71", "0,86"]'::jsonb, 
    2, 
    'Na condição de iminência de deslizamento no plano inclinado, a força que puxa o bloco (P_x = m*g*senθ) é equilibrada pela força máxima de atrito estático (Fat = μ * N = μ * m*g*cosθ). Portanto: m*g*senθ = μ * m*g*cosθ => μ = senθ / cosθ = tgθ. Para θ = 30°, tg 30° = sen 30° / cos 30° = 0,5 / 0,86 ≈ 0,58. Alternativa correta: C.', 
    'EsPCEx 2022', 200),

    -- Questão 7 (EEAr - Física)
    ('44444444-4444-4444-4444-444444444407', 'EEAr', 'fisica', 'Cinemática Escalar', 'facil', 
    'Uma aeronave da Força Aérea Brasileira decola com velocidade escalar inicial de 0 m/s e aceleração escalar constante de 5 m/s² ao longo de uma pista de 1000 m. A velocidade final atingida ao final da pista é:', 
    '["50 m/s", "80 m/s", "100 m/s", "120 m/s", "140 m/s"]'::jsonb, 
    2, 
    'Utilizando a Equação de Torricelli: v² = v₀² + 2 * a * Δs. Sabendo que v₀ = 0, a = 5 m/s² e Δs = 1000 m: v² = 0 + 2 * 5 * 1000 = 10.000 => v = √10.000 = 100 m/s (aproximadamente 360 km/h). Alternativa correta: C.', 
    'EEAr 2024', 120),

    -- Questão 8 (PM - Direito Constitucional)
    ('44444444-4444-4444-4444-444444444408', 'PM', 'direito', 'Direitos e Garantias Fundamentais', 'medio', 
    'Conforme o Artigo 5º, inciso XI, da Constituição Federal de 1988, a casa é asilo inviolável do indivíduo. A entrada de agentes públicos SEM o consentimento do morador é autorizada:', 
    '["A qualquer hora do dia ou da noite, por determinação judicial.", "Durante a noite, apenas em caso de flagrante delito ou desastre, ou para prestar socorro.", "Durante o dia, somente mediante autorização de autoridade policial administrativa.", "Apenas mediante mandado judicial expedido pelo tribunal militar competente.", "Em qualquer situação em que haja fundada suspeita de contravenção penal simples."]'::jsonb, 
    1, 
    'Art. 5º, XI da CF/88: "a casa é asilo inviolável do indivíduo, ninguém nela podendo penetrar sem consentimento do morador, salvo em caso de flagrante delito ou desastre, ou para prestar socorro, ou, durante o dia, por determinação judicial". Portanto, durante a noite, a entrada sem consentimento só é permitida em flagrante delito, desastre ou socorro. A determinação judicial só autoriza entrada durante o dia. Alternativa: B.', 
    'VUNESP PM-SP 2023', 120),

    -- Questão 9 (CBM - Física / Ciências)
    ('44444444-4444-4444-4444-444444444409', 'CBM', 'fisica', 'Termologia e Calorimetria', 'medio', 
    'Um bombeiro militar precisa resfriar uma barra de ferro de 2 kg que está a 300 °C até a temperatura de 50 °C. Sabendo que o calor específico do ferro é c = 0,11 cal/g°C, a quantidade de calor que deve ser retirada da barra é:', 
    '["25.000 cal", "45.000 cal", "55.000 cal", "65.000 cal", "75.000 cal"]'::jsonb, 
    2, 
    'Q = m * c * ΔT. Massa m = 2 kg = 2000 g. Variação de temperatura ΔT = T_final - T_inicial = 50 - 300 = -250 °C. Q = 2000 * 0,11 * (-250) = 220 * (-250) = -55.000 calorias. Portanto, devem ser retiradas 55.000 cal. Alternativa correta: C.', 
    'CBM-RJ 2023', 150),

    -- Questão 10 (ESA - Geografia do Brasil)
    ('44444444-4444-4444-4444-444444444410', 'ESA', 'geografia', 'Domínios Morfoclimáticos', 'facil', 
    'O domínio morfoclimático brasileiro caracterizado por relevo de planaltos com solos ácidos, vegetação arbustiva com troncos retorcidos e clima tropical com duas estações bem definidas (verão chuvoso e inverno seco) é o:', 
    '["Domínio Amazônico", "Domínio do Cerrado", "Domínio da Caatinga", "Domínio das Araucárias", "Domínio dos Mares de Morros"]'::jsonb, 
    1, 
    'As características de solos ácidos e lixiviados, vegetação tropófila com casca grossa e galhos retorcidos, e clima tropical típico com inverno seco definem perfeitamente o Domínio do Cerrado (Savana brasileira). Alternativa correta: B.', 
    'ESA 2023', 120)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- 10. SEED DATA OFICIAL — FLASHCARDS SRS (Modo Anki)
-- ==============================================================================

-- 10.1 Inserção de Decks Militares
INSERT INTO public.flashcard_decks (id, title, slug, description, target_exam, subject, total_cards)
VALUES
    ('55555555-5555-5555-5555-555555555501', 'Fórmulas Imbatíveis de Matemática — ESA & EsPCEx', 'formulas-matematica-militar', 'Áreas de figuras planas, volumes de sólidos, geometria analítica e logaritmos.', 'ESA', 'matematica', 4),
    ('55555555-5555-5555-5555-555555555502', 'Regras de Ouro de Crase & Regência — EsPCEx', 'crase-regencia-espcex', 'Casos proibitivos, casos facultativos e verbos de alta incidência nas provas militares.', 'EsPCEx', 'portugues', 3),
    ('55555555-5555-5555-5555-555555555503', 'Artigo 5º da CF/88 Mastigado — PM & Bombeiros', 'artigo-5-cf-pm', 'Inviolabilidade de domicílio, remédios constitucionais e prisão em flagrante.', 'PM', 'direito', 3)
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description;

-- 10.2 Inserção dos Flashcards
INSERT INTO public.flashcards (id, deck_id, front_text, back_text, explanation, sort_order)
VALUES
    -- Cards Matemática
    ('66666666-6666-6666-6666-666666666601', '55555555-5555-5555-5555-555555555501', 
    'Qual é a fórmula da área de um Triângulo Equilátero de lado L?', 
    'A = (L² * √3) / 4', 
    'Dica: Lembre-se que a altura h = (L * √3) / 2 e a área é (base * h) / 2.', 1),
    
    ('66666666-6666-6666-6666-666666666602', '55555555-5555-5555-5555-555555555501', 
    'Qual é a fórmula do Volume de uma Esfera de raio R?', 
    'V = (4/3) * π * R³', 
    'A área da superfície esférica é 4 * π * R².', 2),

    ('66666666-6666-6666-6666-666666666603', '55555555-5555-5555-5555-555555555501', 
    'Como calcular as coordenadas do vértice de uma parábola (Xv e Yv)?', 
    'Xv = -b / (2a)\nYv = -Δ / (4a)', 
    'Xv indica o instante ou valor de máxima/mínima eficiência, enquanto Yv é o valor máximo/mínimo atingido.', 3),

    ('66666666-6666-6666-6666-666666666604', '55555555-5555-5555-5555-555555555501', 
    'Qual é a relação entre a diagonal de um cubo de aresta a?', 
    'D = a * √3', 
    'A diagonal da face é d = a * √2 e a diagonal espacial do cubo é D = a * √3.', 4),

    -- Cards Português / Crase
    ('66666666-6666-6666-6666-666666666605', '55555555-5555-5555-5555-555555555502', 
    'Quais são os 3 casos em que o uso da crase é FACULTATIVO?', 
    '1. Antes de nome próprio feminino;\n2. Antes de pronome possessivo feminino singular (minha, tua, sua);\n3. Depois da preposição "até".', 
    'Mnemônico: "Mulher, Sua, Até".', 1),

    ('66666666-6666-6666-6666-666666666606', '55555555-5555-5555-5555-555555555502', 
    'Ocorre crase antes de palavras masculinas ou verbos?', 
    'NÃO. Regra proibitiva absoluta.', 
    'Exceção: ocorre crase se estiver subentendida a expressão "à moda de" (ex: bife à milanesa).', 2),

    ('66666666-6666-6666-6666-666666666607', '55555555-5555-5555-5555-555555555502', 
    'Qual é a regência dos verbos ASPIRAR e VISAR no sentido de "desejar/almejar"?', 
    'São Transitivos Indiretos e regem a preposição "A".', 
    'Ex: "O cadete aspira À carreira de oficial". (Exige crase se a palavra seguinte for feminina e admitir artigo).', 3),

    -- Cards Direito PM
    ('66666666-6666-6666-6666-666666666608', '55555555-5555-5555-5555-555555555503', 
    'Quando o mandado judicial autoriza a entrada domiciliar sem consentimento?', 
    'APENAS durante o DIA.', 
    'À noite, somente em caso de flagrante delito, desastre ou para prestar socorro.', 1),

    ('66666666-6666-6666-6666-666666666609', '55555555-5555-5555-5555-555555555503', 
    'Qual remédio constitucional protege a liberdade de locomoção contra ilegalidade ou abuso de poder?', 
    'Habeas Corpus (HC).', 
    'O Habeas Corpus é gratuito e não exige capacidade postulatória (qualquer pessoa pode impetrar).', 2),

    ('66666666-6666-6666-6666-666666666610', '55555555-5555-5555-5555-555555555503', 
    'O que é o Mandado de Segurança (MS) e qual seu prazo decadencial?', 
    'Protege direito líquido e certo não amparado por HC ou HD.\nPrazo decadencial: 120 dias.', 
    'Art. 5º, LXIX da CF/88.', 3)
ON CONFLICT (id) DO NOTHING;
