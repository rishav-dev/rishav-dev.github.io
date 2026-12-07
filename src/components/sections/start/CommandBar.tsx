"use client";

import { useEffect, useRef, useState } from "react";
import { useChrome } from "@/components/chrome/SiteChrome";
import { useAskKey } from "@/lib/keys";

type Mode = "search" | "ask";

const PROMPT = "Search the site or ask a question";

/* Typed text that reads as a question goes to the assistant; anything else
   goes to search. The switch can still be flipped by hand. */
const QUESTION = /\?\s*$|^(who|what|when|where|why|how|is|are|does|did|do|can|could|has|have|tell|which)\b/i;

const SHORTCUTS: { label: string; mode: Mode; query: string }[] = [
  { label: "Senate forecast", mode: "search", query: "senate" },
  { label: "Physics simulator", mode: "search", query: "simulator" },
  { label: "When does he graduate?", mode: "ask", query: "When does Rishav graduate?" },
  { label: "Pitch prizes", mode: "search", query: "pitch" },
  { label: "What is he looking for?", mode: "ask", query: "What roles is Rishav looking for?" },
];

/**
 * One box for both ways in: the site search and the assistant. It hands the
 * typed text to whichever one is selected, so it is a shortcut to the two
 * dialogs that already exist rather than a third way of searching.
 */
export default function CommandBar() {
  const { ask, find } = useChrome();
  const askKey = useAskKey();
  const [value, setValue] = useState("");
  const [picked, setPicked] = useState<Mode | null>(null);
  const [typed, setTyped] = useState(PROMPT.length);
  const ref = useRef<HTMLFormElement>(null);

  const guessed: Mode = QUESTION.test(value.trim()) ? "ask" : "search";
  const mode = picked ?? guessed;

  /* Types the prompt out once, the first time the bar comes into view. */
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        let n = 0;
        setTyped(0);
        timer = window.setInterval(() => {
          n += 1;
          setTyped(n);
          if (n >= PROMPT.length) window.clearInterval(timer);
        }, 26);
      },
      { threshold: 0.8 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const go = (m: Mode, q: string) => (m === "ask" ? ask(q) : find(q));

  return (
    <div className="cb">
      <form
        ref={ref}
        className="cb__bar"
        role="search"
        data-mode={mode}
        onSubmit={(e) => {
          e.preventDefault();
          go(mode, value);
          setValue("");
          setPicked(null);
        }}
      >
        <label htmlFor="cb-input" className="sr-only">
          {PROMPT}
        </label>
        <span className="cb__icon" aria-hidden="true">
          {mode === "ask" ? (
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M10 2.5l1.6 4.6 4.6 1.6-4.6 1.6L10 15l-1.6-4.7L3.8 8.7l4.6-1.6z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" strokeWidth="1.8" />
              <path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          )}
        </span>

        <span className="cb__field">
          <input
            id="cb-input"
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          {!value && (
            <span className="cb__ghost" aria-hidden="true">
              {PROMPT.slice(0, typed)}
              <i className="cb__caret" />
            </span>
          )}
        </span>

        <span className="cb__modes" role="group" aria-label="Send it to">
          <span className="cb__slider" aria-hidden="true" />
          <button type="button" aria-pressed={mode === "search"} onClick={() => setPicked("search")}>
            Search
          </button>
          <button type="button" aria-pressed={mode === "ask"} onClick={() => setPicked("ask")}>
            Ask
          </button>
        </span>

        <button type="submit" className="cb__go" aria-label={mode === "ask" ? "Ask the assistant" : "Search the site"}>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8h10M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>

      <ul className="cb__chips" aria-label="Try one of these">
        {SHORTCUTS.map((s, n) => (
          <li key={s.label} style={{ ["--i" as string]: n }}>
            <button type="button" data-mode={s.mode} onClick={() => go(s.mode, s.query)}>
              <span aria-hidden="true">{s.mode === "ask" ? "✦" : "⌕"}</span>
              {s.label}
            </button>
          </li>
        ))}
      </ul>

      <p className="cb__keys">
        <kbd>/</kbd> searches from anywhere on the site, <kbd>{askKey}</kbd> opens the assistant.
      </p>

      <style jsx>{`
        .cb {
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
        }

        .cb__bar {
          --c: var(--indigo);
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.7rem;
          padding: 0.45rem 0.45rem 0.45rem 1rem;
          border-radius: 1rem;
          border: 1px solid var(--line-strong);
          background:
            linear-gradient(rgb(12 12 18), rgb(12 12 18)) padding-box,
            linear-gradient(110deg, rgb(var(--indigo) / 0.55), rgb(var(--cyan) / 0.55)) border-box;
          border-color: transparent;
          box-shadow:
            0 0 0 1px rgb(255 255 255 / 0.02),
            0 18px 50px -20px rgb(var(--c) / 0.55);
          transition:
            box-shadow 0.35s var(--ease),
            translate 0.35s var(--ease);
        }
        .cb__bar[data-mode="ask"] {
          --c: var(--cyan);
        }
        .cb__bar:focus-within {
          box-shadow:
            0 0 0 3px rgb(var(--c) / 0.25),
            0 22px 60px -18px rgb(var(--c) / 0.7);
        }
        @media (prefers-reduced-motion: no-preference) {
          .cb__bar:focus-within {
            translate: 0 -2px;
          }
        }

        .cb__icon {
          display: grid;
          place-items: center;
          color: rgb(var(--c));
          transition: color 0.25s var(--ease);
        }

        .cb__field {
          position: relative;
          flex: 1;
          min-width: 0;
        }
        .cb__field input {
          width: 100%;
          padding: 0.6rem 0;
          border: 0;
          background: transparent;
          color: var(--text);
          font: inherit;
          font-size: 1rem;
          outline: none;
        }
        .cb__ghost {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          pointer-events: none;
          white-space: nowrap;
          overflow: hidden;
          color: var(--text-faint);
          font-size: 1rem;
        }
        .cb__caret {
          display: inline-block;
          width: 2px;
          height: 1.15em;
          margin-left: 2px;
          background: rgb(var(--c));
        }
        /* Blinks a few times and then holds, so nothing keeps flashing
           next to the text. */
        @media (prefers-reduced-motion: no-preference) {
          .cb__caret {
            animation: cb-blink 1.1s steps(1) 4;
          }
        }
        .cb__field input:focus + .cb__ghost .cb__caret {
          display: none;
        }

        /* Search | Ask, with a pill that slides to the one in use. */
        .cb__modes {
          position: relative;
          display: grid;
          grid-template-columns: 1fr 1fr;
          padding: 3px;
          border-radius: 0.7rem;
          background: rgb(255 255 255 / 0.05);
          border: 1px solid var(--line);
        }
        .cb__slider {
          position: absolute;
          top: 3px;
          bottom: 3px;
          left: 3px;
          width: calc(50% - 3px);
          border-radius: 0.55rem;
          background: rgb(var(--c) / 0.22);
          box-shadow: inset 0 0 0 1px rgb(var(--c) / 0.55);
          transition:
            translate 0.32s ease-out,
            background-color 0.25s var(--ease),
            box-shadow 0.25s var(--ease);
          transition:
            translate 0.32s linear(0, 0.55 18%, 1.06 40%, 0.99 62%, 1),
            background-color 0.25s var(--ease),
            box-shadow 0.25s var(--ease);
        }
        .cb__bar[data-mode="ask"] .cb__slider {
          translate: 100% 0;
        }
        .cb__modes button {
          position: relative;
          padding: 0.4rem 0.75rem;
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--text-faint);
          transition: color 0.2s var(--ease);
        }
        .cb__modes button[aria-pressed="true"] {
          color: var(--text);
        }
        .cb__modes button:focus-visible,
        .cb__go:focus-visible,
        .cb__chips button:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 2px;
        }

        .cb__go {
          display: grid;
          place-items: center;
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 0.7rem;
          color: #050509;
          background: linear-gradient(135deg, rgb(var(--cyan)), rgb(var(--indigo)));
          transition:
            scale 0.15s ease-out,
            filter 0.2s var(--ease);
        }
        .cb__go:hover {
          filter: brightness(1.15);
        }
        .cb__go:active {
          scale: 0.94;
        }

        .cb__chips {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .cb__chips button {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.4rem 0.8rem;
          border-radius: 99px;
          border: 1px solid var(--line-strong);
          background: rgb(255 255 255 / 0.02);
          font-size: 0.8125rem;
          color: var(--text-dim);
          transition:
            color 0.2s var(--ease),
            border-color 0.2s var(--ease),
            background-color 0.2s var(--ease),
            translate 0.2s var(--ease),
            scale 0.12s ease-out;
        }
        .cb__chips button span {
          color: rgb(var(--cyan));
        }
        .cb__chips button[data-mode="search"] span {
          color: rgb(var(--indigo-soft));
        }
        .cb__chips button:hover {
          color: var(--text);
          border-color: rgb(var(--cyan) / 0.5);
          background: rgb(var(--cyan) / 0.07);
        }
        .cb__chips button:active {
          scale: 0.96;
        }
        @media (prefers-reduced-motion: no-preference) {
          .cb__chips button:hover {
            translate: 0 -2px;
          }
          :global([data-reveal="in"]) .cb__chips li {
            animation: cb-chip 0.45s var(--ease) calc(0.25s + var(--i) * 55ms) both;
          }
        }

        .cb__keys {
          font-size: 0.8125rem;
          color: var(--text-faint);
        }
        .cb__keys kbd {
          display: inline-grid;
          place-items: center;
          min-width: 1.6em;
          padding: 0 0.35em;
          border-radius: 5px;
          border: 1px solid var(--line-strong);
          background: rgb(255 255 255 / 0.04);
          font-family: var(--mono);
          font-size: 0.75rem;
          color: var(--text-dim);
        }

        /* Narrow screens: the text gets the whole first row, and the switch
           and the send button share the second. */
        @media (max-width: 560px) {
          .cb__bar {
            flex-wrap: wrap;
            row-gap: 0.35rem;
            padding: 0.45rem 0.45rem 0.45rem 0.9rem;
          }
          .cb__field {
            flex: 1 1 calc(100% - 2.5rem);
          }
          .cb__modes {
            margin-left: auto;
          }
        }

        @keyframes cb-blink {
          50% {
            opacity: 0;
          }
        }
        @keyframes cb-chip {
          from {
            opacity: 0;
            translate: 0 8px;
            scale: 0.96;
          }
        }
      `}</style>
    </div>
  );
}
