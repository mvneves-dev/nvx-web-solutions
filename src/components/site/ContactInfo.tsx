import { AtSign, Mail, MapPin, User } from "lucide-react";
import { useSiteContent, useWhatsApp } from "@/hooks/use-site-content";
import { socialLinks } from "./SocialLinks";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { WhatsAppButton } from "./WhatsAppLink";

export function ContactInfo() {
  const { company, contact } = useSiteContent();
  const wa = useWhatsApp();
  const socials = socialLinks(contact);
  const rows: { icon: typeof User; label: string; value: string; href?: string }[] = [
    { icon: User, label: "Responsável", value: company.owner },
    { icon: MapPin, label: "Localização", value: `${company.location} · Atendimento em ${company.coverage}` },
  ];
  if (contact.email) rows.push({ icon: Mail, label: "E-mail", value: contact.email, href: `mailto:${contact.email}` });
  if (socials.length === 0) rows.push({ icon: AtSign, label: "Redes sociais", value: "Ainda não disponível" });
  for (const s of socials) rows.push({ icon: s.icon, label: s.label, value: s.url.replace(/^https:\/\/(www\.)?/, ""), href: s.url });

  return (
    <div className="flex h-full flex-col rounded-3xl glass p-6 sm:p-8">
      <h2 className="text-xl font-semibold text-foreground">{company.name}</h2>
      <p className="mt-2 text-sm text-muted-foreground">Fale diretamente com a gente.</p>

      <div className="mt-6 rounded-2xl border border-metal/30 bg-metal/5 p-5">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-metal">
          <WhatsAppIcon className="size-4" /> WhatsApp
        </p>
        <p className="mt-2 font-display text-xl font-semibold text-foreground">{wa.display}</p>
        <WhatsAppButton message={contact.directMessage} size="pill" className="mt-4 w-full">
          Conversar agora
        </WhatsAppButton>
      </div>

      <ul className="mt-6 space-y-5">
        {rows.map((r) => (
          <li key={r.label} className="flex gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-metal/25 bg-metal/10 text-metal">
              <r.icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{r.label}</p>
              {r.href ? (
                <a
                  href={r.href}
                  target={r.href.startsWith("http") ? "_blank" : undefined}
                  rel={r.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="break-all text-sm font-medium text-foreground hover:text-metal-light"
                >
                  {r.value}
                </a>
              ) : (
                <p className="text-sm font-medium text-foreground">{r.value}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
