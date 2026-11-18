import { useId } from "react";
import logoSvg from "@/assets/nvx-logo-dark.svg?raw";
import { cn } from "@/lib/utils";

/**
 * Official NVX logo (src/assets/nvx-logo-dark.svg), rendered inline exactly as drawn.
 * Per instance we only namespace the internal ids (so several logos on one page don't
 * share gradient references) and drop the non-visual provenance metadata.
 */
const baseMarkup = logoSvg.replace(/<metadata>[\s\S]*?<\/metadata>/, "");

function scopedMarkup(prefix: string) {
  return baseMarkup
    .replace(/id="([^"]+)"/g, `id="${prefix}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${prefix}-$1"`)
    .replace("<svg ", '<svg aria-hidden="true" focusable="false" ');
}

export function NvxLogo({
  className,
  fit = "height",
  label,
}: {
  className?: string;
  /** "height": size with a height class (width follows). "width": size with a width class. */
  fit?: "height" | "width";
  /** Accessible name; omit when a parent link already names it. */
  label?: string;
}) {
  const prefix = `nvx${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <span
      className={cn(fit === "height" ? "logo-fit-h" : "logo-fit-w", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: scopedMarkup(prefix) }}
    />
  );
}
