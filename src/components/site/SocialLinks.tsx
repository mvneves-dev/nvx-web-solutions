import { Facebook, Instagram, Linkedin, Music2, Youtube, type LucideIcon } from "lucide-react";
import type { SiteSettings } from "@/lib/content";

const networks: { key: "instagram" | "facebook" | "linkedin" | "youtube" | "tiktok"; label: string; icon: LucideIcon }[] = [
  { key: "instagram", label: "Instagram", icon: Instagram },
  { key: "facebook", label: "Facebook", icon: Facebook },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin },
  { key: "youtube", label: "YouTube", icon: Youtube },
  { key: "tiktok", label: "TikTok", icon: Music2 },
];

export function socialLinks(contact: SiteSettings["contact"]) {
  return networks
    .map((n) => ({ ...n, url: contact[n.key].trim() }))
    .filter((n) => /^https:\/\/[^\s]+$/i.test(n.url));
}

export function SocialLinks({ contact, className }: { contact: SiteSettings["contact"]; className?: string }) {
  const links = socialLinks(contact);
  if (links.length === 0) return null;
  return (
    <ul className={className ?? "flex flex-wrap gap-2"}>
      {links.map((l) => (
        <li key={l.key}>
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={l.label}
            className="grid size-10 place-items-center rounded-full border border-metal/30 text-metal transition-colors hover:bg-metal hover:text-primary-foreground"
          >
            <l.icon className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
