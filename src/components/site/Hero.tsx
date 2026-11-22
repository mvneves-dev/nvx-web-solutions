import { Gem, HeartHandshake, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSiteContent } from "@/hooks/use-site-content";
import type { SiteSettings } from "@/lib/content";
import { CmsButton } from "./CmsButton";
import { MetalParticles } from "./MetalParticles";
import { logoMaskUrl, NvxLogo } from "./NvxLogo";
import { Reveal } from "./Reveal";
import { SplitWords } from "./SplitWords";

const highlightIcons = [Sparkles, Gem, HeartHandshake];

/**
 * Hero motion: cursor light + layered mouse parallax (--px/--py, -1..1) and a scroll
 * progress value (--sp, 0..1) that drifts and fades the content as the page scrolls.
 * Pointer effects are off for touch and reduced motion.
 */
function useHeroMotion() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let raf = 0;
    let x = 0.5;
    let y = 0.4;
    const apply = () => {
      raf = 0;
      section.style.setProperty("--mx", `${x * 100}%`);
      section.style.setProperty("--my", `${y * 100}%`);
      section.style.setProperty("--px", ((x - 0.5) * 2).toFixed(3));
      section.style.setProperty("--py", ((y - 0.4) * 2).toFixed(3));
      const h = section.offsetHeight || 1;
      section.style.setProperty("--sp", Math.min(1, Math.max(0, window.scrollY / h)).toFixed(3));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      schedule();
    };
    const onLeave = () => {
      x = 0.5;
      y = 0.4;
      schedule();
    };
    if (fine) {
      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerleave", onLeave);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  return sectionRef;
}

/** Orbit rings + rising particles around the floating NVX name (name only — the bag lives in the header). */
function HeroStage() {
  // Mounted after hydration so the SMIL orbit dot never mismatches the server render.
  const [motionOk, setMotionOk] = useState(false);
  useEffect(() => {
    setMotionOk(true);
  }, []);
  const orbit = "M 20 200 A 180 58 0 1 0 380 200 A 180 58 0 1 0 20 200";

  return (
    <div className="hero-stage relative aspect-square w-[min(82vw,320px)] sm:w-[360px] lg:w-full lg:max-w-[460px]" aria-hidden="true">
      <div className="depth-1 absolute inset-[6%] rounded-full glow-orb animate-breathe" />

      <svg viewBox="0 0 400 400" className="depth-2 absolute inset-0 size-full overflow-visible text-metal" fill="none">
        <defs>
          <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: "var(--metal-light)", stopOpacity: 0.9 }} />
            <stop offset="0.5" style={{ stopColor: "var(--metal)", stopOpacity: 0.08 }} />
            <stop offset="1" style={{ stopColor: "var(--metal-light)", stopOpacity: 0.6 }} />
          </linearGradient>
          <radialGradient id="hero-dot">
            <stop offset="0" style={{ stopColor: "var(--foreground)" }} />
            <stop offset="1" style={{ stopColor: "var(--metal)", stopOpacity: 0 }} />
          </radialGradient>
        </defs>
        <g className="spin-slow origin-center">
          <circle cx="200" cy="200" r="192" stroke="currentColor" strokeOpacity="0.22" strokeDasharray="1 7" />
        </g>
        <g className="spin-mid origin-center">
          <circle cx="200" cy="200" r="158" stroke="url(#hero-ring)" strokeWidth="1" />
          <circle cx="358" cy="200" r="9" fill="url(#hero-dot)" />
          <circle cx="358" cy="200" r="2.4" fill="currentColor" className="text-foreground" />
        </g>
        <g className="spin-fast-reverse origin-center">
          <circle cx="200" cy="200" r="124" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="60 720" strokeLinecap="round" />
          <circle cx="200" cy="200" r="124" stroke="currentColor" strokeOpacity="0.1" />
        </g>
        <g transform="rotate(-16 200 200)">
          <path d={orbit} stroke="currentColor" strokeOpacity="0.28" />
          {motionOk && (
            <g>
              <circle r="8" fill="url(#hero-dot)">
                <animateMotion dur="9s" repeatCount="indefinite" path={orbit} />
              </circle>
              <circle r="2" className="fill-foreground">
                <animateMotion dur="9s" repeatCount="indefinite" path={orbit} />
              </circle>
            </g>
          )}
        </g>
      </svg>

      <MetalParticles className="rounded-full mask-fade" density={0.0006} />

      <div className="depth-3 absolute inset-0 grid place-items-center">
        <div className="relative w-[66%] animate-float-soft">
          <NvxLogo part="wordmark" fit="width" />
          <span className="logo-sheen absolute inset-0" style={{ maskImage: logoMaskUrl("wordmark"), WebkitMaskImage: logoMaskUrl("wordmark") }} />
          <div className="logo-reflection absolute inset-x-0 top-full mt-2">
            <NvxLogo part="wordmark" fit="width" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroView({ home, whatsappNumber }: { home: SiteSettings["home"]; whatsappNumber?: string | undefined }) {
  const sectionRef = useHeroMotion();
  return (
    <section
      ref={sectionRef}
      className="hero relative overflow-hidden pt-28 sm:pt-32 lg:pt-36"
      style={{ "--mx": "50%", "--my": "40%", "--px": 0, "--py": 0, "--sp": 0 } as CSSProperties}
    >
      <div className="depth-bg absolute inset-0 grid-lines" aria-hidden="true" />
      <div className="absolute -left-40 top-10 size-[520px] rounded-full glow-orb animate-drift" aria-hidden="true" />
      <div className="absolute -right-32 bottom-0 size-[420px] rounded-full glow-orb animate-drift [animation-delay:-9s]" aria-hidden="true" />
      <div className="absolute inset-0 cursor-light" aria-hidden="true" />
      <MetalParticles density={0.00006} />

      <div className="hero-content relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 sm:px-8 lg:min-h-[calc(100svh-15rem)] lg:grid-cols-12 lg:gap-6">
        <div className="text-center lg:col-span-7 lg:text-left">
          {home.badge && (
            <p className="hero-fade inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium tracking-wide text-metal-light" style={{ "--d": "0ms" } as CSSProperties}>
              <span className="relative flex size-1.5" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-metal-light opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-metal-light" />
              </span>
              {home.badge}
            </p>
          )}
          <h1 className="mt-6 text-balance text-[2.3rem] font-bold uppercase leading-[1.04] tracking-tight sm:text-6xl lg:text-[4rem] xl:text-[4.6rem]">
            <SplitWords
              text={home.title}
              plainClassName="text-silver-gradient"
              highlightClassName="text-metal-gradient animate-shimmer"
            />
          </h1>
          {home.subtitle && (
            <p className="hero-fade mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0" style={{ "--d": "650ms" } as CSSProperties}>
              {home.subtitle}
            </p>
          )}
          <div className="hero-fade mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start" style={{ "--d": "800ms" } as CSSProperties}>
            <CmsButton link={home.primaryCta} whatsappNumber={whatsappNumber} />
            <CmsButton link={home.secondaryCta} whatsappNumber={whatsappNumber} variant="metalOutline" />
          </div>
        </div>

        <div className="hero-fade flex justify-center lg:col-span-5 lg:justify-end" style={{ "--d": "300ms" } as CSSProperties}>
          <HeroStage />
        </div>
      </div>

      <div className="relative mx-auto mt-6 hidden w-full max-w-7xl justify-center px-8 lg:flex" aria-hidden="true">
        <span className="scroll-cue" />
      </div>

      {home.highlights.length > 0 && (
        <div className="relative mx-auto mt-10 w-full max-w-7xl px-5 pb-16 sm:px-8">
          <ul className="grid gap-3 sm:grid-cols-3">
            {home.highlights.map((h, i) => {
              const Icon = highlightIcons[i % highlightIcons.length] ?? Sparkles;
              return (
                <li key={`${h}-${i}`}>
                  <Reveal delay={i * 100} className="spotlight flex h-full items-center gap-4 rounded-2xl glass p-5 text-left card-interactive">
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
