-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 007: OFICINA DE REDAÇÃO & IA ASSISTENTE DE ESTUDOS
-- Em conformidade com docs/PLANOS/BLOCO_04_PLANO_EXECUTIVO.md
-- ==============================================================================

-- 1. Tabela de Temas de Redação (Catálogo Oficial da Banca)
CREATE TABLE IF NOT EXISTS public.essay_themes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    target_exam TEXT NOT NULL CHECK (target_exam IN ('ESA', 'EsPCEx', 'EEAr', 'PM', 'CBM', 'GERAL')),
    category TEXT NOT NULL DEFAULT 'atualidades',
    motivating_texts JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array com títulos, fontes e trechos dos textos motivadores
    min_lines INT NOT NULL DEFAULT 20,
    max_lines INT NOT NULL DEFAULT 30,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabela de Redações dos Alunos
CREATE TABLE IF NOT EXISTS public.essays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    theme_id UUID REFERENCES public.essay_themes(id) ON DELETE SET NULL,
    theme_title TEXT NOT NULL,
    target_exam TEXT NOT NULL,
    content TEXT NOT NULL,
    line_count INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'evaluated', 'rejected')),
    scores JSONB DEFAULT NULL, -- { "c1": 2.0, "c2": 1.5, "c3": 1.8, "c4": 1.5, "c5": 2.0 }
    final_score NUMERIC(4,2) DEFAULT NULL, -- Nota de 0.00 a 10.00
    feedback_detailed JSONB DEFAULT NULL, -- { "summary": "", "strengths": [], "weaknesses": [], "paragraph_analysis": [], "rewrite_suggestions": [] }
    rejection_reason TEXT DEFAULT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE,
    evaluated_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabela de Conversas com a IA (Tutor Socrático)
CREATE TABLE IF NOT EXISTS public.ai_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Nova Dúvida',
    context_type TEXT NOT NULL DEFAULT 'general' CHECK (context_type IN ('general', 'lesson', 'exam_review', 'essay_tip')),
    context_id TEXT, -- ID opcional da aula ou questão
    target_exam TEXT DEFAULT 'ESA',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Tabela de Mensagens do Chat IA
CREATE TABLE IF NOT EXISTS public.ai_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'assistant')),
    content TEXT NOT NULL,
    tokens_used INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Índices de Desempenho e Cobertura
CREATE INDEX IF NOT EXISTS idx_essay_themes_active ON public.essay_themes(target_exam, is_active);
CREATE INDEX IF NOT EXISTS idx_essays_user_status ON public.essays(user_id, status);
CREATE INDEX IF NOT EXISTS idx_essays_theme ON public.essays(theme_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON public.ai_conversations(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON public.ai_messages(conversation_id, created_at ASC);

-- 6. Habilitação de Row Level Security (RLS)
ALTER TABLE public.essay_themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.essays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;

-- 7. Políticas de Segurança (RLS)

-- Temas: Qualquer usuário autenticado pode ler temas ativos
CREATE POLICY "essay_themes_read_active" ON public.essay_themes
    FOR SELECT USING (is_active = true);

-- Redações: O aluno só acessa e manipula suas próprias redações
CREATE POLICY "essays_read_own" ON public.essays
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "essays_insert_own" ON public.essays
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "essays_update_own" ON public.essays
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "essays_delete_own" ON public.essays
    FOR DELETE USING (auth.uid() = user_id);

-- Conversas IA: O aluno só acessa e manipula suas próprias conversas
CREATE POLICY "ai_conversations_read_own" ON public.ai_conversations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "ai_conversations_insert_own" ON public.ai_conversations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "ai_conversations_update_own" ON public.ai_conversations
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "ai_conversations_delete_own" ON public.ai_conversations
    FOR DELETE USING (auth.uid() = user_id);

-- Mensagens IA: Acesso concedido se a conversa pertencer ao usuário autenticado
CREATE POLICY "ai_messages_read_own" ON public.ai_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.ai_conversations c
            WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid()
        )
    );

CREATE POLICY "ai_messages_insert_own" ON public.ai_messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.ai_conversations c
            WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid()
        )
    );

-- 8. Função e Trigger para Atualização de user_stats quando uma Redação é Avaliada
CREATE OR REPLACE FUNCTION public.handle_essay_evaluated_trigger()
RETURNS TRIGGER AS $$
DECLARE
    v_total_eval INT;
    v_avg_score NUMERIC(4,2);
BEGIN
    -- Só dispara quando a redação transiciona para 'evaluated' ou tem nota alterada
    IF (TG_OP = 'INSERT' AND NEW.status = 'evaluated') OR
       (TG_OP = 'UPDATE' AND NEW.status = 'evaluated' AND (OLD.status != 'evaluated' OR OLD.final_score IS DISTINCT FROM NEW.final_score)) THEN
       
        SELECT COUNT(*), COALESCE(AVG(final_score), 0.00)
        INTO v_total_eval, v_avg_score
        FROM public.essays
        WHERE user_id = NEW.user_id AND status = 'evaluated';

        UPDATE public.user_stats
        SET total_essays_evaluated = v_total_eval,
            avg_essay_score = ROUND(v_avg_score, 2),
            last_activity_at = timezone('utc'::text, now()),
            updated_at = timezone('utc'::text, now())
        WHERE user_id = NEW.user_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_essay_evaluated ON public.essays;
CREATE TRIGGER on_essay_evaluated
    AFTER INSERT OR UPDATE ON public.essays
    FOR EACH ROW EXECUTE FUNCTION public.handle_essay_evaluated_trigger();

-- 9. Função e Trigger para Incrementar Consumo de Tokens da IA em user_stats
CREATE OR REPLACE FUNCTION public.handle_ai_tokens_trigger()
RETURNS TRIGGER AS $$
DECLARE
    v_user_id UUID;
BEGIN
    IF NEW.tokens_used > 0 THEN
        SELECT user_id INTO v_user_id
        FROM public.ai_conversations
        WHERE id = NEW.conversation_id;

        IF v_user_id IS NOT NULL THEN
            UPDATE public.user_stats
            SET total_tokens_used = total_tokens_used + NEW.tokens_used,
                last_activity_at = timezone('utc'::text, now()),
                updated_at = timezone('utc'::text, now())
            WHERE user_id = v_user_id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_ai_message_created ON public.ai_messages;
CREATE TRIGGER on_ai_message_created
    AFTER INSERT ON public.ai_messages
    FOR EACH ROW EXECUTE FUNCTION public.handle_ai_tokens_trigger();

-- 10. Seed Inicial de Temas de Redação Militares Oficiais e Inéditos
INSERT INTO public.essay_themes (id, title, target_exam, category, motivating_texts, min_lines, max_lines, is_active)
VALUES
(
    '11111111-1111-1111-1111-111111111101',
    'O papel das Forças Armadas na preservação da soberania nacional e na proteção da Amazônia',
    'ESA',
    'defesa_nacional',
    '[
        {"title": "Texto I - Artigo 142 da CF/88", "content": "As Forças Armadas, constituídas pela Marinha, pelo Exército e pela Aeronáutica, são instituições nacionais permanentes e regulares, organizadas com base na hierarquia e na disciplina, sob a autoridade suprema do Presidente da República, e destinam-se à defesa da Pátria, à garantia dos poderes constitucionais e, por iniciativa de qualquer destes, da lei e da ordem."},
        {"title": "Texto II - Operações na Faixa de Fronteira", "content": "A Operação Ágata e o Sistema de Vigilância da Amazônia (SIVAM) representam a integração estratégica na repressão ao narcotráfico, biopirataria e desmatamento ilegal, garantindo a presença do Estado brasileiro nas regiões mais inóspitas."}
    ]'::jsonb,
    20,
    30,
    true
),
(
    '11111111-1111-1111-1111-111111111102',
    'Os desafios éticos da inteligência artificial e da tecnologia nas decisões de segurança e combate',
    'EsPCEx',
    'tecnologia_sociedade',
    '[
        {"title": "Texto I - Guerra Cibernética e Drones Autônomos", "content": "O avanço vertiginoso dos sistemas de armas autônomas letais (LAWS) levanta debates mundiais sobre a responsabilidade moral e o cumprimento do Direito Internacional Humanitário nos conflitos modernos."},
        {"title": "Texto II - O Fator Humano e a Liderança Militar", "content": "A tomada de decisão no teatro de operações exige valores de discernimento ético, honra, integridade e respeito aos direitos fundamentais, competências que nenhum algoritmo computacional pode substituir integralmente."}
    ]'::jsonb,
    20,
    30,
    true
),
(
    '11111111-1111-1111-1111-111111111103',
    'A importância da disciplina, resiliência e saúde mental na formação do combatente brasileiro',
    'EEAr',
    'desenvolvimento_humano',
    '[
        {"title": "Texto I - Formação Militar e Superação", "content": "A disciplina consciente é a força motriz que capacita o militar a superar adversidades extremas, agir sob severa pressão e preservar o cumprimento da missão com espírito de corpo e lealdade."},
        {"title": "Texto II - Cuidado e Equilíbrio Emocional", "content": "Nas Forças Armadas contemporâneas, o preparo físico deve caminhar lado a lado com a estabilidade psicológica, fomentando redes de apoio e valorização da vida entre os especialistas e militares de carreira."}
    ]'::jsonb,
    20,
    30,
    true
),
(
    '11111111-1111-1111-1111-111111111104',
    'Policiamento comunitário e a aproximação entre a corporação militar e a sociedade civil',
    'PM',
    'seguranca_publica',
    '[
        {"title": "Texto I - Polícia e Cidadania", "content": "A segurança pública, dever do Estado, direito e responsabilidade de todos, é exercida para a preservação da ordem pública e da incolumidade das pessoas e do patrimônio."},
        {"title": "Texto II - Filosofia Comunitária", "content": "A confiança recíproca entre a comunidade local e o policial na ponta da linha reduz expressivamente a criminalidade preventiva, garantindo um ambiente de paz social e dignidade humana."}
    ]'::jsonb,
    20,
    30,
    true
),
(
    '11111111-1111-1111-1111-111111111105',
    'A prontidão do Corpo de Bombeiros na prevenção e combate a desastres climáticos extremos',
    'CBM',
    'meio_ambiente',
    '[
        {"title": "Texto I - Eventos Climáticos e Defesa Civil", "content": "Enchentes históricas, estiagens severas e queimadas florestais exigem da corporação bombeiro militar modernização de equipamentos, treinamento especializado de resgate em águas rápidas e planejamento preventivo integrado com as prefeituras e a sociedade."},
        {"title": "Texto II - O Lema Vidas Alheias e Riquezas Salvar", "content": "O sacrifício e a dedicação do bombeiro militar refletem o mais nobre compromisso de serviço à pátria e à preservação da vida em momentos de tragédias e calamidades públicas."}
    ]'::jsonb,
    20,
    30,
    true
)
ON CONFLICT (id) DO NOTHING;
