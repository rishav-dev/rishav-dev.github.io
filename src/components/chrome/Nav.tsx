"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useChrome } from "@/components/chrome/SiteChrome";
import { useAskKey } from "@/lib/keys";
import { useScrolled } from "@/lib/scroll";

/* Hash links work from the index; from a detail page they need the leading
   slash to get back there first. Written absolute so both cases behave. */
const LINKS = [
  { href: "/#start", id: "start", label: "Start here" },
  { href: "/#work", id: "work", label: "Work" },
  { href: "/#projects", id: "projects", label: "Projects" },
  { href: "/#ventures", id: "ventures", label: "Ventures" },
  { href: "/#awards", id: "awards", label: "Awards" },
  { href: "/#education", id: "education", label: "Education" },
  { href: "/resume/", id: "", label: "Resume" },
];

/** Every section the bar can point at, in page order, so nested ones win. */
const SPY = ["start", "thesis", "pipeline", "work", "projects", "skills", "methods", "ventures", "awards", "recognition", "education", "contact"];

/**
 * Which home page section is under the top third of the screen. The last one
 * whose top has passed that line wins, so "awards", which sits inside
 * "ventures", takes over once you reach it.
 */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const id of SPY) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return active;
}

/**
 * The bar.
 *
 * Transparent over the hero, glass once you leave it. On the home page the
 * link for the section you're reading lights up, and a hairline along the
 * bottom shows how far down the page you are. Below 1200px the section links
 * fold into Menu, which opens the site search with everything listed.
 */
export default function Nav() {
  const scrolled = useScrolled(40);
  const { ask, find } = useChrome();
  const askKey = useAskKey();
  const pathname = usePathname();
  const home = pathname === "/";
  const spied = useActiveSection(home);
  /* Recognition is awards too, so reading it keeps Awards lit. */
  const active = spied === "recognition" ? "awards" : spied;

  return (
    <header className="nav" data-solid={scrolled ? "" : undefined}>
      <div className="shell nav__inner">
        <a className="nav__mark" href="/#top" aria-label="Rishav Chakravarty, home">
          <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
            <defs>
              <linearGradient id="markGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="rgb(var(--indigo))" />
                <stop offset="55%" stopColor="rgb(var(--cyan))" />
                <stop offset="100%" stopColor="rgb(var(--lime))" />
              </linearGradient>
            </defs>
            {/* Four nodes and the path between them, the pipeline, at 28px. */}
            <path
              d="M5 24 L12 14 L20 19 L27 7"
              fill="none"
              stroke="url(#markGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="5" cy="24" r="2.4" fill="rgb(var(--indigo))" />
            <circle cx="27" cy="7" r="2.4" fill="rgb(var(--lime))" />
          </svg>
          <span className="nav__name">Rishav Chakravarty</span>
        </a>

        <nav className="nav__links" aria-label="Sections">
          {LINKS.map((l) => {
            const current = home && l.id && active === l.id;
            const page = !l.id && pathname.startsWith(l.href);
            return (
              <a
                key={l.href}
                href={l.href}
                aria-current={current ? "true" : page ? "page" : undefined}
              >
                {l.label}
              </a>
            );
          })}
        </nav>

        <div className="nav__tools">
          <button type="button" className="nav__find" onClick={() => find()} aria-keyshortcuts="/">
            <svg className="nav__icon nav__icon--search" width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" strokeWidth="1.7" />
              <path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <svg className="nav__icon nav__icon--menu" width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <span className="nav__findLabel nav__findLabel--wide">Search</span>
            <span className="nav__findLabel nav__findLabel--narrow">Menu</span>
            <kbd aria-hidden="true">/</kbd>
          </button>

          <button type="button" className="nav__ask" onClick={() => ask()} aria-keyshortcuts="Control+K Meta+K">
            <span className="nav__pulse" aria-hidden="true" />
            <span className="nav__askLabel">Ask about me</span>
            <span className="nav__askShort">Ask</span>
            <kbd aria-hidden="true">{askKey}</kbd>
          </button>
        </div>
      </div>

      {/* How far down the page you are. Decorative, so CSS only, and only
          where scroll-driven animations exist. */}
      {home && <span className="nav__progress" aria-hidden="true" />}

      <style jsx>{`
        .nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 50;
          height: var(--bar-h);
          display: flex;
          align-items: center;
          transition:
            background 0.5s var(--ease),
            border-color 0.5s var(--ease),
            backdrop-filter 0.5s var(--ease);
          border-bottom: 1px solid transparent;
        }

        .nav[data-solid] {
          background: rgb(5 5 9 / 0.78);
          border-bottom-color: var(--line);
          backdrop-filter: blur(24px) saturate(160%);
          -webkit-backdrop-filter: blur(24px) saturate(160%);
        }

        .nav__inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          width: 100%;
        }

        .nav__mark {
          display: inline-flex;
          align-items: center;
          gap: 0.7rem;
          flex-shrink: 0;
        }

        .nav__name {
          font-family: var(--display);
          font-weight: 600;
          font-size: 0.95rem;
          letter-spacing: -0.012em;
        }

        .nav__links {
          display: flex;
          gap: 1.4rem;
          font-size: 0.875rem;
          color: var(--text-dim);
        }

        .nav__links a {
          position: relative;
          padding-block: 0.35rem;
          white-space: nowrap;
          transition: color 0.3s var(--ease);
        }
        .nav__links a::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 1px;
          background: rgb(var(--cyan));
          transform: scaleX(0);
          transform-origin: 0 50%;
          transition: transform 0.4s var(--ease);
        }
        .nav__links a:hover,
        .nav__links a[aria-current] {
          color: var(--text);
        }
        .nav__links a:hover::after {
          transform: scaleX(1);
        }
        /* Not colour alone: the current section also gets a full-width bar. */
        .nav__links a[aria-current]::after {
          transform: scaleX(1);
          height: 2px;
          background: linear-gradient(90deg, rgb(var(--cyan)), rgb(var(--indigo)));
        }

        .nav__tools {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .nav__find,
        .nav__ask {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          min-height: 2.25rem;
          padding: 0.45rem 0.55rem 0.45rem 0.8rem;
          border: 1px solid var(--line-strong);
          border-radius: 99px;
          font-size: 0.8125rem;
          color: var(--text-dim);
          transition:
            color 0.3s var(--ease),
            border-color 0.3s var(--ease),
            background 0.3s var(--ease);
        }
        .nav__find:hover,
        .nav__ask:hover {
          color: var(--text);
          border-color: rgb(var(--cyan) / 0.55);
          background: rgb(var(--cyan) / 0.07);
        }

        .nav__icon--menu,
        .nav__findLabel--narrow,
        .nav__askShort {
          display: none;
        }

        /* A live dot. The one piece of ambient motion in the chrome, it is
           what tells you the console is a thing that answers, not a link. */
        .nav__pulse {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgb(var(--lime));
          box-shadow: 0 0 0 0 rgb(var(--lime) / 0.7);
          animation: pulse 2.6s var(--ease-io) infinite;
        }

        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgb(var(--lime) / 0.55);
          }
          70%,
          100% {
            box-shadow: 0 0 0 9px rgb(var(--lime) / 0);
          }
        }

        kbd {
          font-family: var(--mono);
          font-size: 0.6875rem;
          padding: 0.15rem 0.4rem;
          border-radius: 5px;
          border: 1px solid var(--line);
          background: rgb(255 255 255 / 0.05);
          color: var(--text-faint);
        }

        .nav__progress {
          position: absolute;
          left: 0;
          right: 0;
          bottom: -1px;
          height: 2px;
          background: linear-gradient(90deg, rgb(var(--indigo)), rgb(var(--cyan)));
          transform-origin: 0 50%;
          transform: scaleX(0);
          opacity: 0;
        }
        @media (prefers-reduced-motion: no-preference) {
          @supports (animation-timeline: scroll()) {
            .nav__progress {
              opacity: 1;
              animation: nav-progress auto linear both;
              animation-timeline: scroll(root block);
            }
            @keyframes nav-progress {
              from {
                transform: scaleX(0);
              }
              to {
                transform: scaleX(1);
              }
            }
          }
        }

        @media (max-width: 1200px) {
          .nav__links {
            display: none;
          }
          .nav__icon--search,
          .nav__findLabel--wide,
          .nav__find kbd {
            display: none;
          }
          .nav__icon--menu,
          .nav__findLabel--narrow {
            display: inline;
          }
          .nav__find {
            padding-right: 0.85rem;
          }
        }

        @media (max-width: 560px) {
          .nav__name {
            display: none;
          }
          .nav__ask kbd,
          .nav__askLabel {
            display: none;
          }
          .nav__askShort {
            display: inline;
          }
          .nav__ask {
            padding-right: 0.85rem;
          }
        }
      `}</style>
    </header>
  );
}
