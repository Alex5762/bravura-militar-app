-- Seed de Planos Iniciais
-- Os preços reais de cada plano são definidos somente no ambiente de produção.
-- Aqui o valor 0 funciona como placeholder para o fluxo local de desenvolvimento.
INSERT INTO public.plans (name, slug, price_cents, description) VALUES
('Curso Preparatório ESA', 'esa-mensal', 0, 'Preparação completa para a Escola de Sargentos das Armas.'),
('Combo Forças Armadas', 'forcas-armadas-mensal', 0, 'Acesso completo a ESA, EsPCEx e EEAr.'),
('Acesso Total Multicarreiras', 'acesso-total-mensal', 0, 'Acesso a todos os cursos militares, policiais e bombeiros.')
ON CONFLICT (slug) DO NOTHING;

-- Seed de Cursos Iniciais
INSERT INTO public.courses (name, slug, category, target_exam, description, sort_order) VALUES
('Curso Preparatório ESA', 'preparatorio-esa', 'forcas_armadas', 'ESA', 'Trilha completa com edital 100% mapeado para a ESA.', 1),
('Curso Preparatório EsPCEx', 'preparatorio-espcex', 'forcas_armadas', 'EsPCEx', 'Formação completa para a Escola Preparatória de Cadetes do Exército.', 2),
('Curso Preparatório EEAr', 'preparatorio-eear', 'forcas_armadas', 'EEAr', 'Preparação para a Escola de Especialistas de Aeronáutica.', 3),
('Curso Soldado PM', 'soldado-pm', 'policiais', 'PM', 'Preparatório focado nas provas de Soldado da Polícia Militar.', 4),
('Curso Soldado e Oficial Bombeiro', 'bombeiro-militar', 'bombeiros', 'CBM', 'Preparação física e teórica para o Corpo de Bombeiros Militar.', 5)
ON CONFLICT (slug) DO NOTHING;
