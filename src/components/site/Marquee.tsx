import { Fragment } from "react";
import { useSiteContent } from "@/hooks/use-site-content";
import { cn } from "@/lib/utils";

function Row({ items, reverse, outline }: { items: string[]; reverse?: boolean; outline?: boolean }) {
  const track = (
    <div className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
      {items.map((t, i) => (
        <Fragment key={`${t}-${i}`}>
          <span
            className={cn(
              "whitespace-nowrap font-display text-4xl font-bold uppercase tracking-tight sm:text-6xl lg:text-7xl",
              outline ? "text-outline-metal" : "text-metal-gradient",
            )}
          >
            {t}
          </span>
          <span className="size-2.5 shrink-0 rotate-45 bg-metal-gradient sm:size-3" />
        </Fragment>
      ))}
    </div>
  );
  return (
    <div className="marquee-row flex w-max" data-reverse={reverse ? "" : undefined}>
      {track}
      {track}
    </div>
  );
}

/** Infinite band of service names between sections. Decorative: the services are listed below. */
export function Marquee() {
  const { services } = useSiteContent();
  const items = services.map((s) => s.title).slice(0, 8);
  if (items.length === 0) return null;
  return (
    <section aria-hidden="true" className="marquee relative -my-px overflow-hidden border-y border-border bg-ink py-8 sm:py-12">
      <div className="flex -rotate-2 flex-col gap-4 sm:gap-6">
        <Row items={items} outline />
        <Row items={[...items].reverse()} reverse />
      </div>
    </section>
  );
}
