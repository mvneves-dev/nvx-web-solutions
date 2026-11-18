-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "Users can read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Grant admin to the owner's email once it is confirmed
CREATE OR REPLACE FUNCTION public.grant_owner_admin()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND lower(NEW.email) = 'mvneves.dev@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_owner_admin
  AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.grant_owner_admin();

-- Contact submissions
CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  company text CHECK (company IS NULL OR char_length(company) <= 120),
  whatsapp text NOT NULL CHECK (char_length(whatsapp) BETWEEN 10 AND 20),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 255),
  service text NOT NULL CHECK (char_length(service) <= 120),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 2000),
  status text NOT NULL DEFAULT 'novo' CHECK (status IN ('novo', 'em_contato', 'concluido')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_submissions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contact_submissions TO authenticated;
GRANT ALL ON public.contact_submissions TO service_role;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can send a contact request" ON public.contact_submissions
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'novo');
CREATE POLICY "Admins read contact requests" ON public.contact_submissions
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update contact requests" ON public.contact_submissions
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete contact requests" ON public.contact_submissions
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Portfolio projects
CREATE TABLE public.portfolio_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 120),
  category text NOT NULL,
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 600),
  image_url text,
  image_path text,
  is_demo boolean NOT NULL DEFAULT true,
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.portfolio_projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolio_projects TO authenticated;
GRANT ALL ON public.portfolio_projects TO service_role;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published projects are public" ON public.portfolio_projects
  FOR SELECT TO anon, authenticated USING (published = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert projects" ON public.portfolio_projects
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update projects" ON public.portfolio_projects
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete projects" ON public.portfolio_projects
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER portfolio_projects_touch BEFORE UPDATE ON public.portfolio_projects
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Demo projects (clearly marked as demonstrations)
INSERT INTO public.portfolio_projects (title, category, description, image_url, is_demo, sort_order) VALUES
('Site institucional corporativo', 'institucional', 'Conceito de site institucional com apresentação da empresa, serviços e contato, em versão para computador e celular.', '/__l5e/assets-v1/f045f08b-d5f8-484e-bb9f-c6c8555b2af7/portfolio-institucional.webp', true, 1),
('Site para barbearia', 'barbearia', 'Conceito de site para barbearia com galeria de cortes, apresentação do espaço e botão de agendamento pelo WhatsApp.', '/__l5e/assets-v1/44d61275-ecd5-4dc6-a997-5a789ae30a3d/portfolio-barbearia.webp', true, 2),
('Site para restaurante', 'restaurante', 'Conceito de site para restaurante com cardápio visual, ambiente e reservas.', '/__l5e/assets-v1/966c1a92-08f3-4b6c-a1aa-4c95b46272cd/portfolio-restaurante.webp', true, 3),
('Site para clínica de estética', 'clinica', 'Conceito de site para clínica de estética com procedimentos, ambiente e contato.', '/__l5e/assets-v1/b77fbb30-7472-42c5-a798-4322664948e7/portfolio-clinica.webp', true, 4),
('Vitrine para loja', 'loja', 'Conceito de vitrine digital para loja com destaque de produtos e atendimento pelo WhatsApp.', '/__l5e/assets-v1/70de4e21-1415-49f2-839c-133548eada9a/portfolio-loja.webp', true, 5),
('Landing page de campanha', 'landing', 'Conceito de landing page focada em uma oferta, com chamadas claras e captação de contatos.', '/__l5e/assets-v1/d4ed2465-2454-47c6-91c2-0c7f1adfd428/portfolio-landing.webp', true, 6),
('Identidade visual completa', 'identidade', 'Conceito de identidade visual com símbolo, papelaria e aplicações da marca.', '/__l5e/assets-v1/2b88bc93-eb6a-4a8b-b83d-14f4452bc312/portfolio-identidade.webp', true, 7),
('Artes para redes sociais', 'social', 'Conceito de conjunto de posts com identidade visual consistente para o feed.', '/__l5e/assets-v1/6b33558d-6191-459c-a8db-187c92eddc71/portfolio-social.webp', true, 8);

-- Storage policies for the private "portfolio" bucket (admin-only; visitors get images through the site's media route)
CREATE POLICY "Admins read portfolio images" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins upload portfolio images" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update portfolio images" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete portfolio images" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'));