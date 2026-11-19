import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow && (
        <Reveal>
        <p
          className={cn(
            "mb-4 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.28em] text-metal",
          )}
        >
          <span className="h-px w-8 metal-line" aria-hidden="true" />
          {eyebrow}
          <span className="h-px w-8 metal-line" aria-hidden="true" />
        </p>
        </Reveal>
      )}
      <Reveal variant="mask" delay={100}>
        <Heading className="text-balance text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
          {title}
        </Heading>
      </Reveal>
      {description && (
        <Reveal delay={250}>
          <p className="mt-5 text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
