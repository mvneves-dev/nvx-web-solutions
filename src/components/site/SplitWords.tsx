import type { CSSProperties } from "react";
import { splitHighlight } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Headline whose words rise out of a mask one after another (pure CSS, so it also plays
 * before the page becomes interactive). *Starred* words get the metal highlight.
 */
export function SplitWords({
  text,
  plainClassName,
  highlightClassName = "text-metal-gradient",
  startDelay = 150,
  step = 70,
}: {
  text: string;
  plainClassName?: string;
  highlightClassName?: string;
  startDelay?: number;
  step?: number;
}) {
  let n = 0;
  const parts = splitHighlight(text);
  return (
    <>
      {parts.map((part, pi) => {
        const words = part.text.split(/(\s+)/);
        return words.map((w, wi) => {
          if (!w) return null;
          if (/^\s+$/.test(w)) return <span key={`${pi}-${wi}`}> </span>;
          const i = n++;
          return (
            <span key={`${pi}-${wi}`} className="word-mask">
              <span className="word" style={{ "--d": `${startDelay + i * step}ms` } as CSSProperties}>
                <span className={cn(part.highlight ? highlightClassName : plainClassName)}>{w}</span>
              </span>
            </span>
          );
        });
      })}
    </>
  );
}
