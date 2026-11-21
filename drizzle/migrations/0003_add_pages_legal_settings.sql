ALTER TABLE public.site_settings DROP CONSTRAINT IF EXISTS site_settings_key_check;
ALTER TABLE public.site_settings ADD CONSTRAINT site_settings_key_check
  CHECK (key IN ('home','about','company','contact','quote','seo','branding','footer','pages','legal'));
DROP POLICY IF EXISTS "Public site sections are readable" ON public.site_settings;
CREATE POLICY "Public site sections are readable" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (
    key IN ('home','about','company','contact','quote','seo','branding','footer','pages','legal')
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );