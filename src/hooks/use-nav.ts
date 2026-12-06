import { useSiteContent } from "@/hooks/use-site-content";
import { navItems } from "@/lib/site";

const labelKey = {
  "/": "navHome",
  "/sobre": "navAbout",
  "/servicos": "navServices",
  "/portfolio": "navPortfolio",
  "/como-funciona": "navProcess",
  "/contato": "navContact",
} as const;

/** Main menu with labels from the local site settings (falls back to defaults when empty). */
export function useNavItems() {
  const { pages } = useSiteContent();
  return navItems.map((item) => ({ ...item, label: pages[labelKey[item.to]].trim() || item.label }));
}
