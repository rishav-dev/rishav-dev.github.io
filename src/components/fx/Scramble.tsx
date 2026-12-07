"use client";

import { useEffect, useRef, useState } from "react";

const NOISE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/+=#";

/**
 * A label that decodes out of noise the first time it scrolls into view, and
 * again whenever its text changes.
 *
 * Only for monospace text: every glyph is the same width, so nothing around
 * it moves while it runs. Screen readers get the real text from the start,
 * and with reduced motion the text is simply shown.
 */
export default function Scramble({
  text,
  className,
  delay = 0,
  duration = 480,
}: {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      setShown(text);
      return;
    }

    let raf = 0;
    let t0 = 0;
    const noise = (i: number) => (text[i] === " " ? " " : NOISE[(Math.random() * NOISE.length) | 0]);

    const tick = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min(1, Math.max(0, (t - t0 - delay) / duration));
      const solved = Math.floor(p * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) out += i < solved ? text[i] : noise(i);
      setShown(out);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const run = () => {
      seen.current = true;
      raf = requestAnimationFrame(tick);
    };

    /* Already played once: the text changed, so decode the new one now. */
    if (seen.current) {
      run();
      return () => cancelAnimationFrame(raf);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, delay, duration]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
