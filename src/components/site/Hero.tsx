import { Gem, HeartHandshake, Sparkles } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { useSiteContent } from "@/hooks/use-site-content";
import type { SiteSettings } from "@/lib/content";
import { CmsButton } from "./CmsButton";
import { Highlighted } from "./Highlighted";
import { MetalParticles } from "./MetalParticles";
import { NvxLogo } from "./NvxLogo";
import { Reveal } from "./Reveal";

const highlightIcons = [Sparkles, Gem, HeartHandshake];

/** Cursor-following light + gentle 3D tilt of the logo. Off for touch and reduced motion. */
function usePointerLight() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let raf = 0;
    let x = 0.5;
    let y = 0.35;
    const apply = () => {
      raf = 0;
      section.style.setProperty("--mx", `${x * 100}%`);
      section.style.setProperty("--my", `${y * 100}%`);
      const tilt = tiltRef.current;
      if (tilt) {
        const rx = (0.35 - y) * 10;
        const ry = (x - 0.5) * 14;
        tilt.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
    };
    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      x = 0.5;
      y = 0.35;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return { sectionRef, tiltRef };
}

export function HeroView({ home, whatsappNumber }: { home: SiteSettings["home"]; whatsappNumber?: string | undefined }) {
  const { sectionRef, tiltRef } = usePointerLight();
  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-36"
      style={{ "--mx": "50%", "--my": "35%" } as CSSProperties}
    >
      <div className="absolute inset-0 grid-lines" aria-hidden="true" />
      <div className="absolute left-1/2 top-24 h-[560px] w-[560px] -translate-x-1/2 glow-orb" aria-hidden="true" />
      <div className="absolute inset-0 cursor-light" aria-hidden="true" />
      <MetalParticles />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-5 text-center sm:px-8">
        <Reveal>
          <div
            ref={tiltRef}
            className="relative transition-transform duration-700 ease-out will-change-transform"
          >
            <div className="absolute inset-[-20%] rounded-full glow-orb" aria-hidden="true" />
            <NvxLogo fit="width" label="NVX" className="relative w-[200px] animate-float-soft md:w-[280px]" />
          </div>
        </Reveal>

        {home.badge && (
          <Reveal delay={80}>
            <p className="mt-10 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium tracking-wide text-metal-light">
              <span className="size-1.5 rounded-full bg-metal-light" aria-hidden="true" />
              {home.badge}
            </p>
          </Reveal>
        )}
        <Reveal delay={140}>
          <h1 className="mt-6 text-balance text-[2.1rem] font-bold uppercase leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            <Highlighted
              text={home.title}
              plainClassName="text-silver-gradient"
              highlightClassName="text-metal-gradient animate-shimmer"
            />
          </h1>
        </Reveal>
        {home.subtitle && (
          <Reveal delay={200}>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              {home.subtitle}
            </p>
          </Reveal>
        )}
        <Reveal delay={260}>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <CmsButton link={home.secondaryCta} whatsappNumber={whatsappNumber} variant="metalOutline" />
            <CmsButton link={home.primaryCta} whatsappNumber={whatsappNumber} />
          </div>
        </Reveal>
      </div>

      {home.highlights.length > 0 && (
        <div className="relative mx-auto mt-14 w-full max-w-7xl px-5 pb-16 sm:px-8">
          <ul className="grid gap-3 sm:grid-cols-3">
            {home.highlights.map((h, i) => {
              const Icon = highlightIcons[i % highlightIcons.length] ?? Sparkles;
              return (
                <li key={`${h}-${i}`}>
                  <Reveal delay={i * 100} className="flex h-full items-center gap-4 rounded-2xl glass p-5 text-left card-interactive">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-metal/30 bg-metal/10 text-metal-light">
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
