"use client";

import { useState } from "react";
import Tilt from "@/components/fx/Tilt";
import Pitches from "@/components/sections/Pitches";
import { KINNOVATION, PITCHES, VENTURES } from "@/data/profile";

const ARROW_OUT = (
  <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M4 10L10 4M10 4H5.5M10 4v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ARROW_IN = (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 8h10M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A venture's prizes, for the link down to the awards list. */
function prizesFor(slug: string) {
  const won = PITCHES.filter((p) => p.ventureSlug === slug);
  const total = won.reduce((n, p) => n + Number(p.amount.replace(/[^0-9.]/g, "")), 0);
  if (!won.length) return null;
  const money = `$${total.toLocaleString("en-US")}`;
  return {
    href: `#award-${won[0].id}`,
    label: won.length === 1 ? `${money} prize` : `${money} from ${won.length} prizes`,
  };
}

/**
 * Kinnovation Group, the venture studio Rishav co-founded with Kinjal Pandey.
 *
 * This is the one saturated section on the site, and that is a deliberate
 * budget decision: everything else runs on near-black with a single accent, so
 * when the page suddenly floods with colour it reads as a different mode of
 * work rather than as more decoration. Turning the volume up everywhere is how
 * a site ends up looking loud and saying nothing.
 *
 * The co-founder credit is a real link, not a footnote. It is her studio too.
 */
export default function Ventures() {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? VENTURES : VENTURES.filter((v) => v.featured);
  const hidden = VENTURES.length - VENTURES.filter((v) => v.featured).length;

  return (
    <section className="kin" id="ventures">
      <div className="kin__field" aria-hidden="true">
        <span className="bloom" style={{ ["--hue" as string]: "var(--indigo)", width: "52vw", height: "52vw", left: "-10vw", top: "-14vh", opacity: 0.32 }} />
        <span className="bloom" style={{ ["--hue" as string]: "var(--cyan)", width: "44vw", height: "44vw", right: "-8vw", top: "18vh", opacity: 0.16 }} />
      </div>

      <div className="shell kin__inner">
        <header className="kin__head">
          <p className="t-label kin__label" data-reveal>
            {KINNOVATION.role} · Venture studio
          </p>

          <h2 className="kin__mark" data-reveal>
            {KINNOVATION.name}
          </h2>

          <p className="kin__line" data-reveal style={{ ["--reveal-delay" as string]: "90ms" }}>
            Seven ventures I&rsquo;ve started with my co-founder,{" "}
            <a href={KINNOVATION.cofounder.href} target="_blank" rel="noreferrer">
              {KINNOVATION.cofounder.name}
            </a>
            .
          </p>

          <p className="t-body kin__body" data-reveal style={{ ["--reveal-delay" as string]: "160ms" }}>
            {KINNOVATION.body}
          </p>

          <div className="kin__links" data-reveal style={{ ["--reveal-delay" as string]: "220ms" }}>
            <a className="btn btn--primary" href={KINNOVATION.site} target="_blank" rel="noreferrer">
              <span>kinnovationgroup.com</span>
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M4 10L10 4M10 4H5.5M10 4v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </header>

        <ul className="kin__grid">
          {shown.map((v, i) => (
            <li
              key={v.slug}
              data-reveal={v.featured ? "" : undefined}
              data-extra={v.featured ? undefined : ""}
              style={{
                ["--hue" as string]: `var(${v.hue})`,
                ["--reveal-delay" as string]: `${120 + i * 80}ms`,
              }}
            >
              <Tilt className="vent__tilt" max={5}>
                {(() => {
                  const ext = !!v.href && /^https?:/.test(v.href);
                  const prize = prizesFor(v.slug);
                  return (
                    <article className="vent">
                      <div className="vent__top">
                        <h3 className="vent__name">
                          {v.href ? (
                            <a
                              className="vent__main"
                              href={v.href}
                              target={ext ? "_blank" : undefined}
                              rel={ext ? "noreferrer" : undefined}
                            >
                              {v.name}
                            </a>
                          ) : (
                            v.name
                          )}
                        </h3>
                        <span className="vent__stage">{v.stage}</span>
                      </div>

                      <p className="vent__line">{v.line}</p>
                      <p className="vent__body">{v.body}</p>

                      <p className="vent__links">
                        {v.href && (
                          <span className="vent__go" aria-hidden="true">
                            {v.hrefLabel ?? "kinnovationgroup.com"}
                            {ext ? ARROW_OUT : ARROW_IN}
                          </span>
                        )}
                        {v.internal?.map((l) => (
                          <a key={l.href} href={l.href}>
                            {l.label}
                            {ARROW_IN}
                          </a>
                        ))}
                        {prize && (
                          <a className="vent__prize" href={prize.href}>
                            {prize.label}
                            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                              <path d="M8 3v10M3 8l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </a>
                        )}
                        {v.repo && (
                          <a href={v.repo} target="_blank" rel="noreferrer">
                            Source
                            {ARROW_OUT}
                          </a>
                        )}
                      </p>
                    </article>
                  );
                })()}
              </Tilt>
            </li>
          ))}
        </ul>

        {hidden > 0 && (
          <div className="kin__more">
            <button
              type="button"
              className="btn"
              aria-expanded={showAll}
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? "Show fewer ventures" : `View all ventures (${hidden} more)`}
            </button>
          </div>
        )}

        <Pitches />
      </div>

      <style jsx>{`
        .kin {
          position: relative;
          padding-block: clamp(6rem, 16vh, 12rem);
          overflow: hidden;
          isolation: isolate;
          /* A hairline top and bottom so the colour field reads as a distinct
             chapter rather than a gradient that leaked. */
          border-block: 1px solid var(--line);
          background: var(--void);
        }

        .kin__field {
          position: absolute;
          inset: 0;
          z-index: -1;
          contain: strict;
        }

        .kin__inner {
          display: grid;
          gap: clamp(3rem, 8vh, 5.5rem);
        }

        .kin__head {
          max-width: 52rem;
        }

        .kin__label {
          color: rgb(var(--magenta) / 0.95);
        }

        .kin__mark {
          margin-top: 1.25rem;
          font-family: var(--display);
          font-weight: 700;
          font-size: clamp(2.5rem, 8.5vw, 7.5rem);
          line-height: 0.86;
          letter-spacing: -0.033em;
          background: linear-gradient(96deg, rgb(var(--cyan)), rgb(var(--indigo)));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .kin__line {
          margin-top: 1.75rem;
          font-family: var(--display);
          font-weight: 500;
          font-size: clamp(1.125rem, 2.4vw, 1.75rem);
          line-height: 1.3;
          letter-spacing: -0.015em;
          max-width: 30ch;
          text-wrap: balance;
        }

        .kin__body {
          margin-top: 1.5rem;
        }

        .kin__links {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 1.25rem;
          margin-top: 2.25rem;
        }

        .kin__line a {
          border-bottom: 1px solid rgb(var(--magenta) / 0.6);
          transition: border-color 0.3s var(--ease);
        }
        .kin__line a:hover {
          border-bottom-color: rgb(var(--magenta));
        }

        /* --- venture cards ---------------------------------------------- */

        .kin__more {
          display: flex;
          justify-content: center;
          margin-top: 2rem;
        }
        .kin__grid > li[data-extra] {
          animation: kinIn 0.5s var(--ease) both;
        }
        @keyframes kinIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
        }

        .kin__grid {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(19rem, 1fr));
          gap: 1rem;
        }

        /* Stretch the tilt wrapper and the card to the tallest in the row, so
           the "Read more" links all sit on one line. */
        .kin__grid > li {
          display: flex;
        }
        .kin__grid > li > :global(*) {
          flex: 1;
        }

        /* The tilt wrapper owns the perspective; the card inside is what
           actually rotates. Putting perspective on the rotating element itself
           is the usual reason these effects look like a shear. */
        .kin__grid :global(.vent__tilt) {
          height: 100%;
          perspective: 1000px;
        }

        .vent {
          position: relative;
          height: 100%;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          padding: 1.75rem;
          border-radius: var(--radius);
          border: 1px solid rgb(var(--hue) / 0.22);
          background:
            linear-gradient(
              165deg,
              rgb(var(--hue) / 0.13),
              rgb(255 255 255 / 0.02) 55%
            );
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          overflow: hidden;
          transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))
            translateZ(0);
          transform-style: preserve-3d;
          transition:
            transform 0.35s var(--ease),
            border-color 0.5s var(--ease);
        }

        .vent:hover {
          border-color: rgb(var(--hue) / 0.5);
        }

        /* A specular highlight that tracks the pointer across the surface.
           This, not the rotation, is what sells the card as a physical object.
           Tilt alone reads as a CSS trick. */
        .vent::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: radial-gradient(
            36% 46% at var(--mx, 50%) var(--my, 50%),
            rgb(255 255 255 / 0.16),
            transparent 72%
          );
          opacity: 0;
          transition: opacity 0.45s var(--ease);
          pointer-events: none;
        }
        .vent:hover::before {
          opacity: 1;
        }

        /* Corner glow, revealed on hover. */
        .vent::after {
          content: "";
          position: absolute;
          top: -40%;
          right: -30%;
          width: 70%;
          aspect-ratio: 1;
          border-radius: 50%;
          background: radial-gradient(circle, rgb(var(--hue) / 0.5), transparent 70%);
          filter: blur(46px);
          opacity: 0;
          transition: opacity 0.6s var(--ease);
          pointer-events: none;
        }
        .vent:hover::after {
          opacity: 1;
        }

        /* The whole card is the link: the name's link stretches over it.
           The smaller links sit above that layer so they still work. */
        .vent__main::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 1;
          border-radius: inherit;
        }
        .vent__main:focus-visible {
          outline: none;
        }
        .vent:has(.vent__main:focus-visible) {
          outline: 2px solid rgb(var(--hue));
          outline-offset: 3px;
        }
        .vent:has(.vent__main) {
          cursor: pointer;
        }

        .vent__links {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.6rem 1.1rem;
          margin-top: auto;
          padding-top: 1.1rem;
        }
        .vent__links a,
        .vent__go {
          position: relative;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-weight: 500;
          font-size: 0.875rem;
          color: rgb(var(--hue));
          transition: opacity 0.3s var(--ease);
        }
        .vent__go {
          z-index: 0;
        }
        .vent__go svg {
          transition: transform 0.3s var(--ease);
        }
        .vent:hover .vent__go svg {
          transform: translate(2px, -1px);
        }
        .vent__links a:hover {
          opacity: 0.72;
        }
        .vent__links a.vent__prize {
          color: rgb(var(--amber));
          font-size: 0.8125rem;
        }

        .vent__top {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1rem;
        }

        .vent__name {
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.375rem;
          letter-spacing: -0.018em;
          color: rgb(var(--hue));
        }

        .vent__stage {
          font-family: var(--mono);
          font-size: 0.625rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-faint);
          white-space: nowrap;
        }

        .vent__line {
          font-size: 0.9375rem;
          line-height: 1.45;
          color: var(--text);
          text-wrap: pretty;
        }

        .vent__body {
          font-size: 0.875rem;
          line-height: 1.65;
          color: var(--text-dim);
          text-wrap: pretty;
        }

      `}</style>
    </section>
  );
}
