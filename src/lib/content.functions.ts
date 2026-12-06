import savedSettings from "@/content/site-settings.json";
import savedServices from "@/content/services.json";
import savedFaqs from "@/content/faqs.json";
import savedTestimonials from "@/content/testimonials.json";
import { buildSiteContent, type SiteContent } from "./content";

/** Public site content bundled with the static site. */
export function getSiteContent(): SiteContent {
  return buildSiteContent({
    settings: savedSettings,
    services: savedServices,
    faqs: savedFaqs,
    testimonials: savedTestimonials,
  });
}
