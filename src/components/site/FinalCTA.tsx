import { useSiteContent } from "@/hooks/use-site-content";
import { CmsButton } from "./CmsButton";
import { MetalParticles } from "./MetalParticles";
import { Highlighted } from "./Highlighted";
import { Reveal } from "./Reveal";

export function FinalCTA() {
  const { home, contact } = useSiteContent();
  return (
    <section className="relative px-5 py-20 sm:px-8 sm:py-24">
      <Reveal variant="scale" className="border-spin spotlight relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-metal/30 bg-ink-soft px-6 py-14 text-center shadow-metal sm:px-12 sm:py-16">
        <div className="absolute -top-32 left-1/2 h-80 w-[600px] -translate-x-1/2 glow-orb animate-breathe" aria-hidden="true" />
        <div className="absolute inset-0 grid-lines opacity-60" aria-hidden="true" />
        <MetalParticles density={0.00012} />
        <div className="relative">
          <h2 className="text-balance text-3xl font-semibold leading-tight sm:text-4xl">
            <Highlighted text={home.ctaTitle} />
          </h2>
          {home.ctaText && <p className="mx-auto mt-4 max-w-xl text-muted-foreground">{home.ctaText}</p>}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <CmsButton link={home.ctaPrimary} whatsappNumber={contact.whatsappNumber} />
            <CmsButton link={home.ctaSecondary} whatsappNumber={contact.whatsappNumber} variant="glass" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
