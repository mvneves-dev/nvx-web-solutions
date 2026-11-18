import { useSiteContent, useWhatsApp } from "@/hooks/use-site-content";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function FloatingWhatsApp() {
  const { contact } = useSiteContent();
  const wa = useWhatsApp();
  return (
    <a
      href={wa.url(contact.directMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a NVX pelo WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-metal-gradient text-primary-foreground shadow-metal animate-pulse-ring transition-transform duration-300 hover:scale-105 sm:bottom-7 sm:right-7"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
