"use client";

import { type RefObject, useEffect } from "react";

/**
 * Feeds the pointer position into every `.sh-spot` card under `root` as
 * `--mx` and `--my`, which the card's glow and border light are drawn from.
 *
 * Only on devices with a fine pointer that can hover. One update per frame,
 * and the position is the only thing that changes: the glow fading in and out
 * is a CSS transition. Nothing depends on it, so without it the cards are
 * simply unlit.
 */
export function useSpotlight(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const cards = Array.from(el.querySelectorAll<HTMLElement>(".sh-spot"));
    const offs = cards.map((card) => {
      let raf = 0;
      const move = (e: PointerEvent) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);
        });
      };
      card.addEventListener("pointermove", move, { passive: true });
      return () => {
        cancelAnimationFrame(raf);
        card.removeEventListener("pointermove", move);
      };
    });
    return () => offs.forEach((off) => off());
  }, [root]);
}
