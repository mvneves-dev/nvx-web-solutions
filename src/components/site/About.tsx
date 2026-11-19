import { useSiteContent } from "@/hooks/use-site-content";
import type { SiteSettings } from "@/lib/content";
import { getIcon } from "@/lib/icons";
import { Highlighted } from "./Highlighted";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function AboutView({ about, headingLevel = "h2" }: { about: SiteSettings["about"]; headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  return (
    <Section id="sobre">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <Reveal variant="mask">
          <p className="mb-4 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.28em] text-metal">
            <span className="h-px w-8 metal-line" aria-hidden="true" />
            {about.eyebrow}
          </p>
          <Heading className="text-balance text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.75rem]">
            <Highlighted text={about.title} />
          </Heading>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {about.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </Reveal>

        <ul className="grid gap-4">
          {about.pillars.map((p, i) => {
            const Icon = getIcon(p.icon);
            return (
              <li key={`${p.title}-${i}`}>
                <Reveal delay={i * 120} className="spotlight tilt group flex items-center gap-5 rounded-2xl glass p-6 card-interactive">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-metal-gradient text-primary-foreground shadow-metal transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                    <Icon className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-foreground">{p.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}

export function AboutSection({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const { about } = useSiteContent();
  return <AboutView about={about} headingLevel={headingLevel} />;
}
