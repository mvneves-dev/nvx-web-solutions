import { Link } from "@tanstack/react-router";
import { useSiteContent } from "@/hooks/use-site-content";
import { cn } from "@/lib/utils";
import { NvxLogo } from "./NvxLogo";

/** Linked logo for the header (40px tall) and footer (smaller, 80% opacity). */
export function Logo({ className, variant = "header" }: { className?: string; variant?: "header" | "footer" }) {
  const { company } = useSiteContent();
  return (
    <Link
      to="/"
      aria-label={`${company.name} — página inicial`}
      className={cn("inline-flex shrink-0 transition-opacity", variant === "footer" && "opacity-80 hover:opacity-100", className)}
    >
      <NvxLogo className={variant === "header" ? "h-10" : "h-20"} />
    </Link>
  );
}
