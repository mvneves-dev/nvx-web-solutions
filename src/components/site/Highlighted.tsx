import { splitHighlight } from "@/lib/content";

/** Renders CMS text where *starred* words are highlighted in gold. */
export function Highlighted({
  text,
  plainClassName,
  highlightClassName = "text-gold-gradient",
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
