import { Link } from "@tanstack/react-router";
import { useSiteContent } from "@/hooks/use-site-content";
import { cn } from "@/lib/utils";

export function Logo({ className, variant = "header" }: { className?: string; variant?: "header" | "full" }) {
  const { branding, company } = useSiteContent();
  const isFull = variant === "full";
  return (
    <Link to="/" aria-label={`${company.name} — página inicial`} className={cn("inline-flex shrink-0", className)}>
      <img
        src={isFull ? branding.logoFullUrl : branding.logoHeaderUrl}
        alt={company.name}
        width={isFull ? 640 : 532}
        height={isFull ? 286 : 195}
        className={cn("logo-blend w-auto object-contain", isFull ? "h-24 sm:h-28" : "h-10 sm:h-11")}
        decoding="async"
      />
    </Link>
  );
}
