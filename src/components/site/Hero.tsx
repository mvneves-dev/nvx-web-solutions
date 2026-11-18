import { Gem, HeartHandshake, Sparkles } from "lucide-react";
import { useSiteContent } from "@/hooks/use-site-content";
import type { SiteSettings } from "@/lib/content";
import { CmsButton } from "./CmsButton";
import { GoldParticles } from "./GoldParticles";
import { Highlighted } from "./Highlighted";
import { Reveal } from "./Reveal";

const highlightIcons = [Sparkles, Gem, HeartHandshake];

export function HeroView({ home, whatsappNumber }: { home: SiteSettings["home"]; whatsappNumber?: string | undefined }) {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-40">
      <div className="absolute inset-0 grid-lines" aria-hidden="true" />
      <div className="absolute -left-40 top-10 h-[520px] w-[520px] glow-orb" aria-hidden="true" />
      <div className="absolute -right-32 top-40 h-[640px] w-[640px] glow-orb" aria-hidden="true" />
      <GoldParticles />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <div className="min-w-0">
          {home.badge && (
            <Reveal>
              <p className="mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium tracking-wide text-gold-light">
                <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
                {home.badge}
              </p>
            </Reveal>
          )}
          <Reveal delay={80}>
            <h1 className="text-balance text-[2.15rem] font-bold uppercase leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              <Highlighted
                text={home.title}
                plainClassName="text-silver-gradient"
                highlightClassName="text-gold-gradient animate-shimmer"
              />
            </h1>
          </Reveal>
          {home.subtitle && (
            <Reveal delay={160}>
              <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                {home.subtitle}
              </p>
            </Reveal>
          )}
          <Reveal delay={240}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <CmsButton link={home.secondaryCta} whatsappNumber={whatsappNumber} variant="goldOutline" />
              <CmsButton link={home.primaryCta} whatsappNumber={whatsappNumber} />
            </div>
          </Reveal>
        </div>

        {home.heroImageUrl && (
          <Reveal delay={200} className="relative">
            <div className="absolute inset-10 rounded-full glow-orb" aria-hidden="true" />
            <img
              src={home.heroImageUrl}
              alt={home.heroImageAlt}
              width={1280}
              height={1088}
              fetchPriority="high"
              className="relative mx-auto w-full max-w-[420px] mask-fade animate-float-soft sm:max-w-[520px] lg:max-w-[620px]"
            />
          </Reveal>
        )}
      </div>

      {home.highlights.length > 0 && (
        <div className="relative mx-auto mt-12 w-full max-w-7xl px-5 pb-16 sm:px-8 lg:mt-10">
          <ul className="grid gap-3 sm:grid-cols-3">
            {home.highlights.map((h, i) => {
              const Icon = highlightIcons[i % highlightIcons.length] ?? Sparkles;
              return (
                <li key={`${h}-${i}`}>
                  <Reveal delay={i * 100} className="flex h-full items-center gap-4 rounded-2xl glass p-5 card-interactive">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-sm font-semibold leading-snug text-foreground">{h}</span>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

export function Hero() {
  const { home, contact } = useSiteContent();
  return <HeroView home={home} whatsappNumber={contact.whatsappNumber} />;
}
