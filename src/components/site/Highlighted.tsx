import { splitHighlight } from "@/lib/content";

/** Renders CMS text where *starred* words are highlighted in metal. */
export function Highlighted({
  text,
  plainClassName,
  highlightClassName = "text-metal-gradient",
}: {
  text: string;
  plainClassName?: string;
  highlightClassName?: string;
}) {
  return (
    <>
      {splitHighlight(text).map((p, i) =>
        p.highlight ? (
          <span key={i} className={highlightClassName}>
            {p.text}
          </span>
        ) : plainClassName ? (
          <span key={i} className={plainClassName}>
            {p.text}
          </span>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}
