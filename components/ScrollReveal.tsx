"use client";

import { useEffect } from "react";

/** An element to reveal: tagged itself, or a direct child of a tagged wrapper. */
const TARGET = "[data-reveal], [data-reveal-children] > *";

/**
 * Subtle fade-and-rise as content scrolls into view, once per page load.
 *
 * Targets: any `[data-reveal]` element, plus each direct child of a
 * `[data-reveal-children]` element (case-study `Block`s). A target nested
 * inside another target is skipped so nothing animates twice.
 *
 * Each target animates the first time it enters the viewport, then stays put:
 * scrolling back up doesn't replay it. A new page's content is new elements, so
 * navigating (or reloading) starts fresh. Targets are picked up whenever they
 * appear in the DOM, because on client-side navigation the new page can render
 * after the URL changes.
 *
 * The hidden starting state lives in globals.css and only applies once the
 * inline script in layout.tsx has tagged <html> with `reveal`, so the page stays
 * fully visible without JavaScript or with reduced motion.
 */
export function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("reveal")) return;

    const intersection = new IntersectionObserver(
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
          intersection.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const observed = new WeakSet<Element>();
    const scan = () => {
      for (const el of document.querySelectorAll(TARGET)) {
        if (observed.has(el)) continue;
        observed.add(el);
        if (el.hasAttribute("data-revealed")) continue;
        if (el.parentElement?.closest(TARGET)) {
          // Nested inside another target: it moves with its parent.
          el.setAttribute("data-revealed", "done");
          continue;
        }
        intersection.observe(el);
      }
    };

    let frame = 0;
    const mutations = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    scan();
    // Hand control from the CSS failsafe to these observers.
    root.classList.add("reveal-armed");

    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      intersection.disconnect();
    };
  }, []);

  return null;
}
