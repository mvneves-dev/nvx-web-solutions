import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { resolveLink, type CmsLink } from "@/lib/content";
import { WhatsAppIcon } from "./WhatsAppIcon";

/** A button whose label and destination come from local site settings. */
export function CmsButton({
  link,
  whatsappNumber,
  variant = "metal",
  size = "xl",
  className,
}: {
  link: CmsLink;
  whatsappNumber?: string | undefined;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
}) {
  const target = resolveLink(link.href, whatsappNumber);
  const isWhatsApp = link.href.trim() === "whatsapp";
  if (!link.label.trim()) return null;
  return (
    <Button asChild variant={variant} size={size} className={className}>
      {target.kind === "internal" ? (
        <Link to={target.to}>
          {link.label}
          <ArrowRight className="size-4" />
        </Link>
      ) : (
        <a href={target.href} target="_blank" rel="noopener noreferrer">
          {isWhatsApp && <WhatsAppIcon className="size-4" />}
          {link.label}
        </a>
      )}
    </Button>
  );
}
