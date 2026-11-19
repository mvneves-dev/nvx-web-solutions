import { useSiteContent } from "@/hooks/use-site-content";
import { getIcon } from "@/lib/icons";
import { Highlighted } from "./Highlighted";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";

export function Differentials() {
  const { about } = useSiteContent();
  if (about.differentials.length === 0) return null;
  return (
    <Section tone="soft">
      <SectionHeading eyebrow={about.differentialsEyebrow} title={<Highlighted text={about.differentialsTitle} />} />
      <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {about.differentials.map((it, i) => {
          const Icon = getIcon(it.icon);
          return (
            <li key={`${it.title}-${i}`}>
              <Reveal delay={(i % 3) * 90} className="spotlight group flex h-full gap-5 rounded-2xl glass p-6 card-interactive">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-metal/30 bg-metal/10 text-metal transition-all duration-500 group-hover:-rotate-6 group-hover:bg-metal group-hover:text-primary-foreground">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-foreground">{it.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{it.text}</p>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
