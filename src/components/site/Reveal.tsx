import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children?: ReactNode;
  className?: string;
  delay?: number;
  /** up: rise + soften in. mask: wipe up from a mask. scale: zoom in. line: draw left-to-right. */
  variant?: "up" | "mask" | "scale" | "line";
}

/** Animates content in as it scrolls into view. */
export function Reveal({ children, className, delay = 0, variant = "up" }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);

  // Once the entrance has played, hand transitions back to the hover effects (no delay).
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => setDone(true), delay + 1300);
    return () => window.clearTimeout(t);
  }, [visible, delay]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn("reveal", variant !== "up" && `reveal-${variant}`, visible && "is-visible", done && "reveal-done", className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {/* The mask sits on an inner layer: a fully clipped element never reports entering the viewport. */}
      {variant === "mask" ? <div className="reveal-mask-inner">{children}</div> : children}
    </div>
  );
}
