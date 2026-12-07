"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Subtle fade-and-rise as content scrolls into view, once per page load.
 *
 * Targets: any `[data-reveal]` element, plus each direct child of a
 * `[data-reveal-children]` element (case-study `Block`s). A target nested
 * inside another target is skipped so nothing animates twice.
 *
 * Each target animates the first time it enters the viewport, then stays put:
 * scrolling back up doesn't replay it. Navigating to a page (or reloading)
 * starts fresh. The hidden starting state lives in globals.css and only applies
 * once the inline script in layout.tsx has tagged <html> with `reveal`, so the
 * page stays fully visible without JavaScript or with reduced motion.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("reveal")) return;

    const candidates = [
      ...document.querySelectorAll<HTMLElement>("[data-reveal], [data-reveal-children] > *"),
    ].filter((el) => !el.hasAttribute("data-revealed"));
    const targets = candidates.filter((el) => !candidates.some((other) => other !== el && other.contains(el)));

    const observer = new IntersectionObserver(
      (entries) => {
        // Things that come into view together cascade in, top to bottom.
        let i = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const delay = Math.min(i++, 4) * 90;
          el.style.setProperty("--reveal-delay", `${delay}ms`);
          el.setAttribute("data-revealed", "animating");
          setTimeout(() => el.setAttribute("data-revealed", "done"), delay + 800);
          observer.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    // Hand control from the CSS failsafe to this observer.
    root.classList.add("reveal-armed");
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
