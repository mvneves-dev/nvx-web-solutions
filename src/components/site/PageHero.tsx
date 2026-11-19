import type { ReactNode } from "react";
import { MetalParticles } from "./MetalParticles";
import { Reveal } from "./Reveal";

export function PageHero({ eyebrow, title, description }: { eyebrow: string; title: ReactNode; description?: ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44">
      <div className="absolute inset-0 grid-lines" aria-hidden="true" />
      <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 glow-orb animate-breathe" aria-hidden="true" />
      <MetalParticles density={0.00005} />
      <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-8">
        <Reveal>
          <p className="mb-5 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.28em] text-metal">
            <span className="h-px w-8 metal-line" aria-hidden="true" />
            {eyebrow}
            <span className="h-px w-8 metal-line" aria-hidden="true" />
          </p>
          <h1 className="text-balance text-4xl font-semibold leading-[1.1] text-foreground sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description && (
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              {description}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
