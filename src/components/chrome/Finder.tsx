"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GROUP_ORDER, SITE_INDEX, searchIndex, type IndexItem } from "@/data/siteIndex";
import { useAskKey } from "@/lib/keys";

/**
 * Find anything on the site.
 *
 * Opened with "/" from anywhere, from the Search button in the bar, or from
 * Menu on a phone, where it is the menu. With nothing typed it lists the whole
 * site by group, so it doubles as the site map. Typing narrows it.
 *
 * A native modal <dialog>: the browser handles the backdrop, Escape, keeping
 * focus inside and putting focus back on whatever opened it. The results are
 * real links, so middle-click and "open in new tab" work, and the arrow keys
 * move between them.
 */
export default function Finder({
  open,
  initial,
  onClose,
  onAsk,
}: {
  open: boolean;
  initial: string;
  onClose: () => void;
  onAsk: (question?: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const askKey = useAskKey();

  /* Open and close the native dialog from React state. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery(initial);
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.select());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, initial]);

  /* Escape and click-outside close the dialog themselves; keep state in step. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);

    /* Click outside to close, where `closedby` is not supported yet. Tests the
       pointer position rather than the event target, because the dialog is
       also the target for clicks on its own padding. */
    let pressedOutside = false;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const down = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const up = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    const native = "closedBy" in HTMLDialogElement.prototype;
    if (!native) {
      dialog.addEventListener("pointerdown", down);
      dialog.addEventListener("pointerup", up);
    }
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", down);
      dialog.removeEventListener("pointerup", up);
    };
  }, [onClose]);

  const results = useMemo(() => searchIndex(query), [query]);
  const searching = query.trim().length > 0;

  const groups = useMemo(() => {
    if (searching) return [];
    return GROUP_ORDER.map((g) => ({ group: g, items: SITE_INDEX.filter((i) => i.group === g) })).filter(
      (g) => g.items.length,
    );
  }, [searching]);

  const focusables = () =>
    Array.from(listRef.current?.querySelectorAll<HTMLElement>("[data-result]") ?? []);

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusables()[0]?.focus();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const first = focusables()[0];
      if (first) first.click();
      else if (query.trim()) onAsk(query.trim());
    }
  };

  const onListKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = focusables();
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[Math.min(items.length - 1, at + 1)]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (at <= 0) inputRef.current?.focus();
      else items[at - 1]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      /* Typing on a result goes back to the search box. */
      inputRef.current?.focus();
    }
  };

  const renderItem = (item: IndexItem, showGroup: boolean) => {
    const inner = (
      <>
        <span className="fd__main">
          <span className="fd__title">{item.title}</span>
          <span className="fd__text">{item.text}</span>
        </span>
        <span className="fd__meta">
          {showGroup && <span className="fd__group">{item.group}</span>}
          {item.tag && <span className="fd__tag">{item.tag === "⌘K" ? askKey : item.tag}</span>}
          {item.external && <span className="fd__ext" aria-label="opens in a new tab">↗</span>}
        </span>
      </>
    );

    if (item.action === "ask") {
      return (
        <li key={item.id}>
          <button type="button" className="fd__item" data-result="" onClick={() => onAsk()}>
            {inner}
          </button>
        </li>
      );
    }

    return (
      <li key={item.id}>
        <a
          className="fd__item"
          data-result=""
          href={item.href}
          target={item.external ? "_blank" : undefined}
          rel={item.external ? "noreferrer" : undefined}
          download={item.download ? "" : undefined}
          onClick={() => {
            /* Same-page jumps keep the page; close so the section is visible. */
            if (!item.external && !item.download) dialogRef.current?.close();
          }}
        >
          {inner}
        </a>
      </li>
    );
  };

  return (
    <dialog
      ref={dialogRef}
      className="fd"
      aria-labelledby="fd-title"
      /* closedby="any" adds click-outside to Escape. Spread because it is newer than React's typings. */
      {...{ closedby: "any" }}
    >
      <div className="fd__head">
        <h2 id="fd-title" className="fd__h">
          Everything on this site
          <span>{SITE_INDEX.length} pages, demos and downloads</span>
        </h2>
        <form method="dialog">
          <button className="fd__close" aria-label="Close">
            esc
          </button>
        </form>
      </div>

      <div className="fd__search">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" strokeWidth="1.6" />
          <path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onInputKey}
          placeholder="Try “simulator”, “forecast”, “resume” or “awards”"
          aria-label="Search the site"
          aria-describedby="fd-count"
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
      </div>
      <p id="fd-count" className="fd__count" aria-live="polite">
        {searching
          ? results.length
            ? `${results.length} ${results.length === 1 ? "match" : "matches"}`
            : "No matches"
          : "Type to narrow it down, or browse below."}
      </p>

      <div className="fd__list" ref={listRef} onKeyDown={onListKey}>
        {searching ? (
          results.length ? (
            <ul>{results.map((i) => renderItem(i, true))}</ul>
          ) : (
            <div className="fd__empty">
              <p>Nothing on the site matches &ldquo;{query.trim()}&rdquo;.</p>
              <button type="button" className="btn" data-result="" onClick={() => onAsk(query.trim())}>
                Ask the assistant instead
              </button>
            </div>
          )
        ) : (
          groups.map((g) => (
            <section key={g.group} className="fd__groupBlock" aria-label={g.group}>
              <h2 className="fd__gh">{g.group}</h2>
              <ul>{g.items.map((i) => renderItem(i, false))}</ul>
            </section>
          ))
        )}
      </div>

      <p className="fd__foot" aria-hidden="true">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> move
        </span>
        <span>
          <kbd>Enter</kbd> open
        </span>
        <span>
          <kbd>Esc</kbd> close
        </span>
        <span>
          <kbd>{askKey}</kbd> ask the assistant
        </span>
      </p>

      <style jsx global>{`
        .fd {
          width: min(46rem, calc(100vw - 1.5rem));
          max-height: min(44rem, calc(100svh - 3rem));
          margin: clamp(0.75rem, 8vh, 6rem) auto auto;
          padding: 0;
          border: 1px solid var(--line-strong);
          border-radius: 1.1rem;
          background: rgb(12 12 19 / 0.96);
          color: var(--text);
          box-shadow:
            0 40px 120px -20px rgb(0 0 0 / 0.8),
            0 0 0 1px rgb(var(--indigo) / 0.12);
          overflow: hidden;
        }
        .fd[open] {
          display: flex;
          flex-direction: column;
        }
        .fd:modal {
          overscroll-behavior: contain;
        }
        .fd::backdrop {
          background: rgb(3 3 7 / 0.66);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          overflow: hidden;
          overscroll-behavior: contain;
        }
        @media (prefers-reduced-motion: no-preference) {
          .fd[open] {
            animation: fd-in 0.32s var(--ease);
          }
          @keyframes fd-in {
            from {
              opacity: 0;
              transform: translateY(-10px) scale(0.985);
            }
          }
        }

        .fd__head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1rem 1.25rem 0.25rem;
        }
        .fd__h {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 0.3rem 0.8rem;
          font-family: var(--display);
          font-size: 1rem;
          font-weight: 600;
          letter-spacing: -0.012em;
        }
        .fd__h span {
          font-family: var(--mono);
          font-size: 0.6875rem;
          font-weight: 400;
          letter-spacing: 0;
          color: var(--text-faint);
        }
        .fd__close {
          font-family: var(--mono);
          font-size: 0.6875rem;
          padding: 0.3rem 0.55rem;
          border-radius: 6px;
          border: 1px solid var(--line-strong);
          color: var(--text-dim);
        }
        .fd__close:hover {
          color: var(--text);
          border-color: rgb(var(--cyan) / 0.5);
        }

        .fd__search {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin: 0.75rem 1.25rem 0;
          padding: 0.15rem 1rem;
          border-radius: 0.8rem;
          border: 1px solid var(--line-strong);
          background: rgb(255 255 255 / 0.03);
          color: var(--text-faint);
          transition: border-color 0.3s var(--ease);
        }
        .fd__search:focus-within {
          border-color: rgb(var(--cyan) / 0.6);
          color: rgb(var(--cyan));
        }
        .fd__search input {
          flex: 1;
          min-width: 0;
          padding: 0.8rem 0;
          border: 0;
          background: transparent;
          color: var(--text);
          font: inherit;
          font-size: 1.0625rem;
        }
        .fd__search input:focus-visible {
          outline: none;
        }
        .fd__search input::placeholder {
          color: var(--text-faint);
        }

        .fd__count {
          padding: 0.6rem 1.25rem 0.4rem;
          font-family: var(--mono);
          font-size: 0.6875rem;
          color: var(--text-faint);
        }

        .fd__list {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
          padding: 0 0.6rem 0.75rem;
        }
        .fd__list ul {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .fd__groupBlock + .fd__groupBlock {
          margin-top: 0.6rem;
        }
        .fd__gh {
          position: sticky;
          top: 0;
          z-index: 1;
          padding: 0.55rem 0.65rem 0.35rem;
          font-family: var(--mono);
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgb(var(--cyan) / 0.9);
          background: rgb(12 12 19 / 0.97);
        }

        .fd__item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          width: 100%;
          padding: 0.65rem 0.7rem;
          border-radius: 0.65rem;
          text-align: left;
          color: inherit;
          transition: background 0.2s var(--ease);
        }
        .fd__item:hover,
        .fd__item:focus-visible {
          background: rgb(var(--indigo) / 0.16);
          outline: none;
        }
        .fd__item:focus-visible {
          box-shadow: inset 0 0 0 1px rgb(var(--cyan) / 0.7);
        }
        .fd__main {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          min-width: 0;
        }
        .fd__title {
          font-size: 0.9375rem;
          font-weight: 500;
          color: var(--text);
        }
        .fd__text {
          font-size: 0.8125rem;
          line-height: 1.45;
          color: var(--text-dim);
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .fd__item:focus-visible .fd__text,
        .fd__item:hover .fd__text {
          -webkit-line-clamp: 2;
        }
        .fd__meta {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          flex-shrink: 0;
        }
        .fd__group,
        .fd__tag {
          font-family: var(--mono);
          font-size: 0.625rem;
          white-space: nowrap;
          padding: 0.2rem 0.45rem;
          border-radius: 99px;
          border: 1px solid var(--line-strong);
          color: var(--text-dim);
        }
        .fd__group {
          border-color: transparent;
          color: var(--text-faint);
        }
        .fd__ext {
          font-size: 0.8125rem;
          color: var(--text-faint);
        }

        .fd__empty {
          padding: 1.5rem 0.7rem;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1rem;
          color: var(--text-dim);
        }

        .fd__foot {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem 1.1rem;
          padding: 0.7rem 1.25rem;
          border-top: 1px solid var(--line);
          font-size: 0.75rem;
          color: var(--text-faint);
        }
        .fd__foot kbd {
          display: inline-block;
          min-width: 1.4em;
          margin-right: 0.2rem;
          padding: 0.05rem 0.3rem;
          border-radius: 4px;
          border: 1px solid var(--line-strong);
          font-family: var(--mono);
          font-size: 0.6875rem;
          text-align: center;
          color: var(--text-dim);
        }

        @media (max-width: 640px) {
          .fd {
            margin-top: 0.75rem;
            max-height: calc(100svh - 1.5rem);
          }
          .fd__group {
            display: none;
          }
          .fd__foot {
            display: none;
          }
        }
      `}</style>
    </dialog>
  );
}
