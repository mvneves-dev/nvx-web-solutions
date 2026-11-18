-- Editable site settings (one JSON object per section)
CREATE TABLE public.site_settings (
  key text PRIMARY KEY CHECK (key IN ('home', 'about', 'company', 'contact', 'quote', 'seo', 'branding', 'footer')),
  value jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(value) = 'object' AND pg_column_size(value) < 200000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Site settings are public" ON public.site_settings
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert settings" ON public.site_settings
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update settings" ON public.site_settings
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete settings" ON public.site_settings
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER site_settings_touch BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Services
CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 120),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 600),
  icon text NOT NULL DEFAULT 'Sparkles' CHECK (char_length(icon) <= 40),
  image_url text CHECK (image_url IS NULL OR char_length(image_url) <= 500),
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.services TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.services TO authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active services are public" ON public.services
  FOR SELECT TO anon, authenticated USING (active = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert services" ON public.services
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update services" ON public.services
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete services" ON public.services
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER services_touch BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- FAQ
CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL CHECK (char_length(question) BETWEEN 5 AND 300),
  answer text NOT NULL CHECK (char_length(answer) BETWEEN 5 AND 2000),
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.faqs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.faqs TO authenticated;
GRANT ALL ON public.faqs TO service_role;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published FAQs are public" ON public.faqs
  FOR SELECT TO anon, authenticated USING (published = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert faqs" ON public.faqs
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update faqs" ON public.faqs
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete faqs" ON public.faqs
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER faqs_touch BEFORE UPDATE ON public.faqs
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Testimonials (only real, authorized ones are added by the admin; none seeded)
CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  company text CHECK (company IS NULL OR char_length(company) <= 120),
  text text NOT NULL CHECK (char_length(text) BETWEEN 10 AND 1000),
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published testimonials are public" ON public.testimonials
  FOR SELECT TO anon, authenticated USING (published = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert testimonials" ON public.testimonials
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update testimonials" ON public.testimonials
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete testimonials" ON public.testimonials
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER testimonials_touch BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Portfolio project links and quote budget range
ALTER TABLE public.portfolio_projects ADD COLUMN project_url text
  CHECK (project_url IS NULL OR (project_url ~* '^https?://' AND char_length(project_url) <= 500));
ALTER TABLE public.contact_submissions ADD COLUMN budget text
  CHECK (budget IS NULL OR char_length(budget) <= 120);

-- Existing site content moved into the database
INSERT INTO public.services (title, description, icon, sort_order) VALUES
('Criação de sites profissionais', 'Sites modernos, personalizados, responsivos e desenvolvidos para apresentar empresas e conquistar novos clientes.', 'MonitorSmartphone', 1),
('Landing pages', 'Páginas estratégicas para divulgação de produtos, serviços, campanhas e captação de contatos.', 'LayoutTemplate', 2),
('Gestão de redes sociais', 'Planejamento, organização e gerenciamento da presença digital das empresas nas redes sociais.', 'Share2', 3),
('Criação de posts e artes', 'Desenvolvimento de artes profissionais, conteúdos visuais e materiais para fortalecer a comunicação da marca.', 'PenTool', 4),
('Otimização de Instagram', 'Organização de perfil, biografia, identidade visual, destaques e apresentação profissional.', 'AtSign', 5),
('Identidade visual e logotipos', 'Criação de identidades visuais para empresas que desejam construir uma marca forte e reconhecível.', 'Palette', 6),
('Google Meu Negócio', 'Configuração, organização e otimização do Perfil da Empresa no Google para facilitar que clientes encontrem o negócio.', 'MapPin', 7),
('Manutenção de sites', 'Atualizações, melhorias, correções e suporte para manter os sites funcionando corretamente.', 'Wrench', 8),
('Consultoria de presença digital', 'Orientação estratégica para empresas que desejam melhorar sua apresentação e posicionamento na internet.', 'Compass', 9),
('Automação de WhatsApp', 'Implementação de soluções de automação para facilitar o atendimento, organizar contatos e agilizar a comunicação com clientes.', 'Bot', 10);

INSERT INTO public.faqs (question, answer, sort_order) VALUES
('Quanto custa criar um site?', 'O valor depende do tipo de site, da quantidade de páginas, das funcionalidades e do conteúdo necessário. Por isso, cada orçamento é feito de forma personalizada, após entendermos o seu projeto. Fale com a gente pelo WhatsApp para receber uma proposta.', 1),
('Quanto tempo demora para desenvolver um projeto?', 'O prazo varia conforme a complexidade do projeto e a disponibilidade de materiais, como textos e imagens. A estimativa de prazo é apresentada junto com a proposta, depois da conversa inicial.', 2),
('O site funciona em celulares?', 'Sim. Os sites são desenvolvidos para se adaptar a celulares, tablets e computadores, mantendo uma boa leitura e navegação em diferentes tamanhos de tela.', 3),
('Vocês atendem empresas de outras cidades?', 'Sim. A NVX Web Solutions está em Brasília – DF e atende clientes de todo o Brasil, com conversas e acompanhamento realizados de forma online.', 4),
('Posso solicitar apenas a criação de um site?', 'Pode. Você pode contratar apenas o serviço de que precisa ou combinar diferentes serviços, conforme os objetivos do seu negócio.', 5),
('Vocês também trabalham com redes sociais?', 'Sim. Trabalhamos com gestão de redes sociais, criação de posts e artes e otimização de perfil no Instagram.', 6),
('Posso solicitar manutenção depois da entrega?', 'Sim. Oferecemos o serviço de manutenção de sites para atualizações, melhorias e correções. As condições são combinadas de acordo com cada necessidade.', 7),
('Como faço para contratar um serviço?', 'Basta entrar em contato pelo WhatsApp ou preencher o formulário de orçamento. Conversamos sobre o seu projeto e, em seguida, enviamos uma proposta personalizada.', 8);

-- Private "site-media" bucket: images served through the site's media route; only admins touch objects directly
CREATE POLICY "Admins read site media" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins upload site media" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update site media" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete site media" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));