import { useLoaderData } from "@tanstack/react-router";
import type { SiteContent } from "@/lib/content";
import { formatWhatsappDisplay, normalizeWhatsappNumber, whatsappUrl } from "@/lib/whatsapp";

/** Site content loaded once by the root route from bundled JSON over defaults. */
export function useSiteContent(): SiteContent {
  return useLoaderData({ from: "__root__" });
}

export function useWhatsApp() {
  const { contact } = useSiteContent();
  const number = normalizeWhatsappNumber(contact.whatsappNumber);
  return {
    number,
    display: formatWhatsappDisplay(number),
    url: (message?: string) => whatsappUrl(message, number),
  };
}
