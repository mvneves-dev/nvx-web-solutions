DROP POLICY IF EXISTS "Site settings are public" ON public.site_settings;

CREATE POLICY "Public site sections are readable"
ON public.site_settings
FOR SELECT
TO anon, authenticated
USING (
  key IN ('home', 'about', 'company', 'contact', 'quote', 'seo', 'branding', 'footer')
  OR public.has_role(auth.uid(), 'admin'::public.app_role)
);