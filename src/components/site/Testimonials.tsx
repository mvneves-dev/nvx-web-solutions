import { MessageSquareQuote, Quote } from "lucide-react";
import { useSiteContent } from "@/hooks/use-site-content";
import { Highlighted } from "./Highlighted";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";

export function TestimonialsSection() {
  const { testimonials, pages } = useSiteContent();
  return (
    <Section tone="soft">
      <SectionHeading eyebrow={pages.testimonialsEyebrow} title={<Highlighted text={pages.testimonialsTitle} />} />
      {testimonials.length > 0 ? (
        <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <li key={t.id}>
              <Reveal delay={i * 90} className="spotlight h-full rounded-2xl glass p-7 card-interactive">
                <Quote className="size-6 text-metal" />
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/90">{t.text}</p>
                <p className="mt-6 text-sm font-semibold text-foreground">{t.name}</p>
                {t.company && <p className="text-xs text-muted-foreground">{t.company}</p>}
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <Reveal className="mx-auto mt-12 max-w-2xl rounded-3xl glass p-8 text-center sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-metal/30 bg-metal/10 text-metal">
            <MessageSquareQuote className="size-6" />
          </span>
          <p className="mt-6 text-lg font-semibold text-foreground">{pages.testimonialsEmptyTitle}</p>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{pages.testimonialsEmptyText}</p>
        </Reveal>
      )}
    </Section>
  );
}
