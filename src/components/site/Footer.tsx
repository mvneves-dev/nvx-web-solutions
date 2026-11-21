import { Link } from "@tanstack/react-router";
import { Mail, MapPin } from "lucide-react";
import { useSiteContent, useWhatsApp } from "@/hooks/use-site-content";
import { useNavItems } from "@/hooks/use-nav";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function Footer() {
  const { company, contact, footer, services, pages, legal } = useSiteContent();
  const navItems = useNavItems();
  const wa = useWhatsApp();
  return (
    <footer className="relative border-t border-border bg-ink-soft/70">
      <div className="absolute inset-x-0 top-0 h-px metal-line" aria-hidden="true" />
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.3fr]">
        <div className="space-y-5">
          <Logo variant="footer" />
          {footer.description && (
            <p className="max-w-xs whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{footer.description}</p>
          )}
          <SocialLinks contact={contact} />
        </div>

        <div>
          <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-metal">Navegação</h2>
          <ul className="space-y-3 text-sm">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-muted-foreground transition-colors hover:text-metal-light">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/orcamento" className="text-muted-foreground transition-colors hover:text-metal-light">
                {pages.headerCta}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-metal">Serviços</h2>
          <ul className="space-y-3 text-sm">
            {services.slice(0, 6).map((s) => (
              <li key={s.id}>
                <Link to="/servicos" className="text-muted-foreground transition-colors hover:text-metal-light">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-metal">Contato</h2>
          <ul className="space-y-4 text-sm">
            <li>
              <a
                href={wa.url(contact.directMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-metal-light"
              >
                <WhatsAppIcon className="size-4 shrink-0 text-metal" />
                {wa.display}
              </a>
            </li>
            {contact.email && (
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-3 break-all text-muted-foreground transition-colors hover:text-metal-light"
                >
                  <Mail className="size-4 shrink-0 text-metal" />
                  {contact.email}
                </a>
              </li>
            )}
            <li className="flex items-start gap-3 text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-metal" />
              <span>
                {company.location}
                <br />
                Atendimento em {company.coverage}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:px-8">
          <p>{footer.copyright}</p>
          <div className="flex items-center gap-5">
            <Link to="/privacidade" className="transition-colors hover:text-metal-light">
              {legal.privacyTitle}
            </Link>
            <Link to="/termos" className="transition-colors hover:text-metal-light">
              {legal.termsTitle}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
