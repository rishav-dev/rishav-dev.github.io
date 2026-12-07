"use client";

import Link from "next/link";
import SiteChrome, { useChrome } from "@/components/chrome/SiteChrome";

const PLACES = [
  { href: "/#start", label: "Start here", text: "The short version and where to look" },
  { href: "/projects/senate-forecast-2026/", label: "The Senate forecast", text: "33 of 35 races called right" },
  { href: "/#methods", label: "Methods, live", text: "Monte Carlo, regression and an A/B test" },
  { href: "/resume/", label: "Resume", text: "One page, with a PDF" },
];

function Body() {
  const { find, ask } = useChrome();
  return (
    <main id="main" tabIndex={-1} className="nf">
      <div className="shell nf__inner">
        <p className="t-label">Error 404</p>
        <h1 className="t-section">This page isn&rsquo;t here.</h1>
        <p className="t-body">
          The link may be old, or the address may have a typo. Search the site, ask the assistant, or start from one of these.
        </p>
        <div className="nf__actions">
          <button type="button" className="btn btn--primary" onClick={() => find()}>
            <span>Search the site</span>
          </button>
          <button type="button" className="btn" onClick={() => ask()}>
            Ask the assistant
          </button>
        </div>
        <ul className="nf__list">
          {PLACES.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>
                <strong>{p.label}</strong>
                <span>{p.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        /* Top-aligned, not centered: centered content jumps when the web
           fonts swap in. */
        .nf {
          min-height: 100svh;
          padding-block: clamp(8rem, 20vh, 12rem) 4rem;
        }
        .nf__inner .t-section {
          margin-top: 1.25rem;
        }
        .nf__inner .t-body {
          margin-top: 1.25rem;
        }
        .nf__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
          margin-top: 2rem;
        }
        .nf__list {
          list-style: none;
          margin: 2.5rem 0 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
          gap: 0.75rem;
          max-width: 60rem;
        }
        .nf__list :global(a) {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          height: 100%;
          padding: 1rem 1.1rem;
          border-radius: 0.9rem;
          border: 1px solid var(--line);
          background: rgb(255 255 255 / 0.025);
          transition:
            border-color 0.2s var(--ease),
            background-color 0.2s var(--ease);
        }
        .nf__list :global(a:hover) {
          border-color: rgb(var(--cyan) / 0.5);
          background: rgb(var(--cyan) / 0.05);
        }
        .nf__list strong {
          font-weight: 600;
          color: var(--text);
        }
        .nf__list span {
          font-size: 0.875rem;
          color: var(--text-dim);
        }
      `}</style>
    </main>
  );
}

/** The page for any address that doesn't exist, with ways back in. */
export default function NotFound() {
  return (
    <SiteChrome>
      <Body />
    </SiteChrome>
  );
}
