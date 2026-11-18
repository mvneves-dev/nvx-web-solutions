import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import type { Database } from "@/integrations/supabase/types";
import { buildSiteContent, type SiteContent } from "./content";

/** Public site content for every page (SSR-safe; reads only published rows through public policies). */
export const getSiteContent = createServerFn({ method: "GET" }).handler(async (): Promise<SiteContent> => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const empty = { settings: null, services: null, faqs: null, testimonials: null };
  if (!url || !key) return buildSiteContent(empty);

  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });

  try {
    const [settings, services, faqs, testimonials] = await Promise.all([
      db.from("site_settings").select("key, value"),
      db
        .from("services")
        .select("id, title, description, icon, image_url")
        .eq("active", true)
        .order("sort_order")
        .order("created_at"),
      db.from("faqs").select("id, question, answer").eq("published", true).order("sort_order").order("created_at"),
      db
        .from("testimonials")
        .select("id, name, company, text")
        .eq("published", true)
        .order("sort_order")
        .order("created_at"),
    ]);
    return buildSiteContent({
      settings: settings.error ? null : settings.data,
      services: services.error ? null : services.data,
      faqs: faqs.error ? null : faqs.data,
      testimonials: testimonials.error ? null : testimonials.data,
    });
  } catch (error) {
    console.error("getSiteContent failed", error);
    return buildSiteContent(empty);
  }
});
