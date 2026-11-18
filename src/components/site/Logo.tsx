import { Link } from "@tanstack/react-router";
import { useSiteContent } from "@/hooks/use-site-content";
import { cn } from "@/lib/utils";
import { NvxLogo } from "./NvxLogo";

/** Linked logo: header shows only the bag mark (40px tall); footer shows the full logo, smaller, at 80% opacity. */
export function Logo({ className, variant = "header" }: { className?: string; variant?: "header" | "footer" }) {
  const { company } = useSiteContent();
  return (
    <Link
      to="/"
      aria-label={`${company.name} — página inicial`}
      className={cn(
        "group inline-flex shrink-0 transition-opacity",
        variant === "footer" && "opacity-80 hover:opacity-100",
        className,
      )}
    >
      {variant === "header" ? (
        <NvxLogo part="mark" className="h-10 transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105" />
      ) : (
        <NvxLogo className="h-20" />
      )}
    </Link>
  );
}
