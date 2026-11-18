import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useWhatsApp } from "@/hooks/use-site-content";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface WhatsAppButtonProps {
  message: string;
  children: ReactNode;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  icon?: boolean;
  ariaLabel?: string;
}

/** A button that opens a WhatsApp conversation (configured number) with a pre-filled message. */
export function WhatsAppButton({
  message,
  children,
  variant = "metal",
  size = "xl",
  className,
  icon = true,
  ariaLabel,
}: WhatsAppButtonProps) {
  const wa = useWhatsApp();
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <a
        href={wa.url(message)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel ? `${ariaLabel} (abre o WhatsApp)` : undefined}
      >
        {icon && <WhatsAppIcon className="size-4" />}
        {children}
      </a>
    </Button>
  );
}
