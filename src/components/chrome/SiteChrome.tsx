"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Nav from "@/components/chrome/Nav";

/* The assistant and the search carry the site's whole knowledge base and
   search index, and most visits never open them. They load on their own:
   quietly once the page is idle, or straight away when someone opens one. */
const Console = dynamic(() => import("@/components/console/Console"), { ssr: false });
const Finder = dynamic(() => import("@/components/chrome/Finder"), { ssr: false });

interface Chrome {
  /** Open the assistant, optionally with a question already asked. */
  ask: (question?: string) => void;
  /** Open the site search, optionally with something already typed. */
  find: (query?: string) => void;
}

const ChromeContext = createContext<Chrome>({ ask: () => {}, find: () => {} });

/** The assistant and the search, from anywhere inside the page. */
export const useChrome = () => useContext(ChromeContext);

const typing = (el: EventTarget | null) => {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
};

/**
 * Everything every page shares: the skip link, the bar, the assistant (⌘K)
 * and the site search (/). Each page used to wire its own copy of the bar and
 * the assistant; now they all wrap themselves in this.
 */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [seed, setSeed] = useState<string | null>(null);
  const [finderOpen, setFinderOpen] = useState(false);
  const [finderSeed, setFinderSeed] = useState("");
  const [warm, setWarm] = useState(false);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 2500));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => setWarm(true), { timeout: 4000 });
    return () => cancel(id);
  }, []);

  const ask = useCallback((question?: string) => {
    setFinderOpen(false);
    setSeed(question?.trim() ? question.trim() : null);
    setConsoleOpen(true);
  }, []);

  const find = useCallback((query?: string) => {
    setConsoleOpen(false);
    setFinderSeed(query ?? "");
    setFinderOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setFinderOpen(false);
        setConsoleOpen((v) => !v);
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !typing(e.target)) {
        e.preventDefault();
        find();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [find]);

  const value = useMemo(() => ({ ask, find }), [ask, find]);

  return (
    <ChromeContext.Provider value={value}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      {children}
      {(warm || consoleOpen) && (
        <Console open={consoleOpen} seed={seed} onSeedUsed={() => setSeed(null)} onClose={() => setConsoleOpen(false)} />
      )}
      {(warm || finderOpen) && <Finder open={finderOpen} initial={finderSeed} onClose={() => setFinderOpen(false)} onAsk={ask} />}
    </ChromeContext.Provider>
  );
}
