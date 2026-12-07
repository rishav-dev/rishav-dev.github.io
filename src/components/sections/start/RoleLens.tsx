"use client";

import { useEffect, useState } from "react";
import { ROLE_LENSES, type RoleLens as Lens } from "@/data/roles";

/**
 * "Hiring for": pick a role and get the three pieces of work that show it
 * best. It also marks the page with the role, so the Skills section further
 * down highlights the skills that matter for it.
 */
export default function RoleLens() {
  const [id, setId] = useState<Lens["id"] | null>(null);
  const lens = ROLE_LENSES.find((r) => r.id === id) ?? null;

  useEffect(() => {
    const root = document.documentElement;
    if (id) root.dataset.role = id;
    else delete root.dataset.role;
    return () => {
      delete root.dataset.role;
    };
  }, [id]);

  return (
    <div className="rlx">
      <div className="rlx__bar">
        <p className="rlx__q" id="rlx-q">
          Hiring for
        </p>
        <div className="rlx__opts" role="radiogroup" aria-labelledby="rlx-q">
          {ROLE_LENSES.map((r) => (
            <button key={r.id} type="button" role="radio" aria-checked={id === r.id} onClick={() => setId(id === r.id ? null : r.id)}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {lens && (
        <div className="rlx__panel" key={lens.id} aria-live="polite">
          <p className="rlx__line">
            {lens.line} <span>The skills that matter for it are highlighted in the Skills section.</span>
          </p>
          <ol className="rlx__ev">
            {lens.evidence.map((e, i) => (
              <li key={e.href + e.label} style={{ ["--i" as string]: i }}>
                <a href={e.href}>
                  <i aria-hidden="true">{i + 1}</i>
                  <span>
                    <strong>{e.label}</strong>
                    <em>{e.why}</em>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}

      <style jsx>{`
        .rlx {
          margin-top: clamp(2rem, 5vh, 3rem);
        }
        .rlx__bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.75rem 1rem;
        }
        .rlx__q {
          font-family: var(--mono);
          font-size: 0.75rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgb(var(--cyan));
        }
        .rlx__opts {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        .rlx__opts button {
          padding: 0.5rem 0.95rem;
          border-radius: 99px;
          border: 1px solid var(--line-strong);
          font-size: 0.875rem;
          color: var(--text-dim);
          transition:
            color 0.2s var(--ease),
            background-color 0.2s var(--ease),
            border-color 0.2s var(--ease),
            scale 0.12s ease-out;
        }
        .rlx__opts button:hover {
          color: var(--text);
          border-color: rgb(var(--cyan) / 0.5);
        }
        .rlx__opts button:active {
          scale: 0.96;
        }
        .rlx__opts button[aria-checked="true"] {
          color: #050509;
          background: linear-gradient(120deg, rgb(var(--cyan)), rgb(var(--indigo-soft)));
          border-color: transparent;
        }
        .rlx__opts button:focus-visible,
        .rlx__ev a:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 2px;
        }
        .rlx__panel {
          margin-top: 1rem;
          padding: 1.1rem 1.25rem;
          border-radius: var(--radius);
          border: 1px solid rgb(var(--cyan) / 0.3);
          background:
            radial-gradient(80% 120% at 0% 0%, rgb(var(--cyan) / 0.08), transparent 60%),
            rgb(255 255 255 / 0.02);
        }
        .rlx__line {
          font-size: 0.9375rem;
          color: var(--text);
        }
        .rlx__line span {
          color: var(--text-faint);
          font-size: 0.8125rem;
        }
        .rlx__ev {
          list-style: none;
          margin: 0.9rem 0 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.6rem;
        }
        .rlx__ev a {
          display: flex;
          gap: 0.7rem;
          height: 100%;
          padding: 0.8rem 0.9rem;
          border-radius: 0.8rem;
          border: 1px solid var(--line);
          background: rgb(9 9 14 / 0.6);
          transition:
            border-color 0.2s var(--ease),
            translate 0.2s var(--ease);
        }
        .rlx__ev a:hover {
          border-color: rgb(var(--cyan) / 0.5);
        }
        .rlx__ev i {
          flex: none;
          display: grid;
          place-items: center;
          width: 1.5rem;
          height: 1.5rem;
          border-radius: 50%;
          font-style: normal;
          font-family: var(--mono);
          font-size: 0.6875rem;
          color: #050509;
          background: rgb(var(--cyan));
        }
        .rlx__ev strong {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text);
        }
        .rlx__ev em {
          display: block;
          margin-top: 0.15rem;
          font-style: normal;
          font-size: 0.8125rem;
          line-height: 1.45;
          color: var(--text-dim);
        }
        @media (prefers-reduced-motion: no-preference) {
          .rlx__panel {
            animation: rlx-in 0.3s var(--ease) both;
          }
          .rlx__ev li {
            animation: rlx-in 0.35s var(--ease) calc(0.05s + var(--i) * 60ms) both;
          }
          .rlx__ev a:hover {
            translate: 0 -2px;
          }
        }
        @keyframes rlx-in {
          from {
            opacity: 0;
            translate: 0 6px;
          }
        }
        @media (max-width: 760px) {
          .rlx__ev {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
