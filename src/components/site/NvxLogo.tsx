import { useId } from "react";
import logoSvg from "@/assets/nvx-logo-dark.svg?raw";
import { cn } from "@/lib/utils";

/**
 * Official NVX logo (src/assets/nvx-logo-dark.svg), rendered inline exactly as drawn.
 * Per instance we only namespace the internal ids (so several logos on one page don't
 * share gradient references) and drop the non-visual provenance metadata.
 *
 * `part` shows a piece of the same drawing by framing it (viewBox) and leaving the other
 * shapes out — the shapes themselves are never redrawn, resized or recolored.
 */
export type LogoPart = "full" | "mark" | "wordmark";

const baseMarkup = logoSvg.replace(/<metadata>[\s\S]*?<\/metadata>/, "");

// Shapes in the file: s0–s4 = bag, s5–s7 = "NVX", w* = "WEB SOLUTIONS".
const parts: Record<LogoPart, { viewBox: string; keep: (id: string) => boolean } | null> = {
  full: null,
  mark: { viewBox: "186 -4 444 348", keep: (id) => /^s[0-4]$/.test(id) },
  wordmark: { viewBox: "-4 403 777 276", keep: (id) => /^s[5-7]$/.test(id) || /^w\d+$/.test(id) },
};

function partMarkup(part: LogoPart) {
  const cfg = parts[part];
  if (!cfg) return baseMarkup;
  const [, , w, h] = cfg.viewBox.split(" ");
  return baseMarkup
    .replace(/viewBox="[^"]*"/, `viewBox="${cfg.viewBox}"`)
    .replace(/ width="\d+"/, ` width="${w}"`)
    .replace(/ height="\d+"/, ` height="${h}"`)
    .replace(/<use href="#([\w-]+)" fill="[^"]*"\/>/g, (m, id: string) => (cfg.keep(id) ? m : ""));
}

const partCache = new Map<LogoPart, string>();
function getPart(part: LogoPart) {
  let markup = partCache.get(part);
  if (!markup) {
    markup = partMarkup(part);
    partCache.set(part, markup);
  }
  return markup;
}

function scopedMarkup(part: LogoPart, prefix: string) {
  return getPart(part)
    .replace(/id="([^"]+)"/g, `id="${prefix}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${prefix}-$1"`)
    .replace("<svg ", '<svg aria-hidden="true" focusable="false" ');
}

/** The logo piece as a CSS mask image, so light effects can follow the letter shapes exactly. */
export function logoMaskUrl(part: LogoPart) {
  return `url("data:image/svg+xml,${encodeURIComponent(getPart(part))}")`;
}

export function NvxLogo({
  className,
  fit = "height",
  label,
  part = "full",
}: {
  className?: string;
  /** "height": size with a height class (width follows). "width": size with a width class. */
  fit?: "height" | "width";
  /** Accessible name; omit when a parent link already names it. */
  label?: string;
  part?: LogoPart;
}) {
  const prefix = `nvx${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <span
      className={cn(fit === "height" ? "logo-fit-h" : "logo-fit-w", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: scopedMarkup(part, prefix) }}
    />
  );
}
