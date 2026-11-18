import { useEffect, useRef } from "react";

const INTERACTIVE = 'a, button, [role="button"], summary, label[for], input[type="submit"]';

/**
 * Site-wide motion details (desktop pointer only, off for reduced motion):
 * - cursor ring that trails the pointer and grows over clickable things
 * - magnetic pull on `.magnetic` buttons
 * - light that follows the pointer inside `.spotlight` cards, and 3D tilt on `.tilt` cards
 * Plus a thin scroll-progress line at the top on every device.
 */
export function MotionLayer() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  // Scroll progress
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Pointer effects
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ring = ringRef.current;
    if (!fine || reduced || !ring) return;

    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    let raf = 0;
    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;

    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.translate = `${rx}px ${ry}px`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const releaseMagnet = () => {
      if (magnet) magnet.style.translate = "";
      magnet = null;
    };
    const releaseTilt = () => {
      if (tilt) tilt.style.transform = "";
      tilt = null;
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      ring.dataset["visible"] = "";
      const target = e.target instanceof Element ? e.target : null;

      ring.toggleAttribute("data-hover", !!target?.closest(INTERACTIVE));

      const m = target?.closest<HTMLElement>(".magnetic") ?? null;
      if (m !== magnet) releaseMagnet();
      if (m) {
        magnet = m;
        const r = m.getBoundingClientRect();
        const dx = (x - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (y - (r.top + r.height / 2)) / (r.height / 2);
        m.style.translate = `${(dx * 8).toFixed(1)}px ${(dy * 6).toFixed(1)}px`;
      }

      const s = target?.closest<HTMLElement>(".spotlight");
      if (s) {
        const r = s.getBoundingClientRect();
        s.style.setProperty("--sx", `${x - r.left}px`);
        s.style.setProperty("--sy", `${y - r.top}px`);
      }

      const t = target?.closest<HTMLElement>(".tilt") ?? null;
      if (t !== tilt) releaseTilt();
      if (t) {
        tilt = t;
        const r = t.getBoundingClientRect();
        const px = (x - r.left) / r.width - 0.5;
        const py = (y - r.top) / r.height - 0.5;
        t.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-4px)`;
      }
    };
    const onLeave = () => {
      delete ring.dataset["visible"];
      releaseMagnet();
      releaseTilt();
    };
    const onDown = () => ring.setAttribute("data-down", "");
    const onUp = () => ring.removeAttribute("data-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      releaseMagnet();
      releaseTilt();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
      <div ref={barRef} className="scroll-progress" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  );
}
