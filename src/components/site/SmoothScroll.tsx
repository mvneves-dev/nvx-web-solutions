import { useRouter } from "@tanstack/react-router";
import Lenis from "lenis";
import { useEffect } from "react";

/** Inertial smooth scrolling for mouse/trackpad. Off for touch screens and reduced motion. */
export function SmoothScroll() {
  const router = useRouter();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      anchors: { offset: -96 },
      prevent: (node) => !!node.closest?.('[role="dialog"], [data-lenis-prevent], [data-radix-scroll-area-viewport]'),
    });

    // Pause while a dialog or the mobile menu locks the page.
    const lockObserver = new MutationObserver(() => {
      if (document.body.hasAttribute("data-scroll-locked")) lenis.stop();
      else lenis.start();
    });
    lockObserver.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });

    // New page: jump to the top immediately instead of gliding there.
    const unsubscribe = router.subscribe("onResolved", ({ pathChanged }) => {
      if (pathChanged) lenis.scrollTo(0, { immediate: true, force: true });
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      unsubscribe();
      lockObserver.disconnect();
      lenis.destroy();
    };
  }, [router]);

  return null;
}
