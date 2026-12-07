"use client";

import { useEffect } from "react";
import BootSequence from "@/components/boot/BootSequence";
import SiteChrome from "@/components/chrome/SiteChrome";
import Cursor from "@/components/fx/Cursor";
import Hero from "@/components/sections/Hero";
import StartHere from "@/components/sections/StartHere";
import Thesis from "@/components/sections/Thesis";
import Pipeline from "@/components/sections/Pipeline";
import Work from "@/components/sections/Work";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Methods from "@/components/sections/Methods";
import Repos from "@/components/sections/Repos";
import Ventures from "@/components/sections/Ventures";
import Recognition from "@/components/sections/Recognition";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";
import { useReveal } from "@/lib/reveal";

/**
 * The index.
 *
 * One page, in the order a hiring manager reads it: hero, a "start here" that
 * says where everything is, then about, experience, projects, skills and code,
 * ventures and awards, recognition, education, and a footer that is also the
 * contact page.
 *
 * The detail pages under /work and /projects are the only places that go
 * deeper. Everything on the site is also one search away: press / anywhere.
 */
export default function Home() {
  useReveal();

  /* Arriving with a hash, following "Projects" from a detail page, or a
     shared deep link, lands in the wrong place. The browser jumps as soon as
     the element exists, but four sticky sections above it are still resolving
     their heights, so the target has moved by the time the page settles.
     Re-aim once layout is stable, then once more after fonts land. */
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash === "#top") return;

    const aim = () => {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
    };

    const t1 = window.setTimeout(aim, 120);
    const t2 = window.setTimeout(aim, 700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <SiteChrome>
      <BootSequence />
      <Cursor />

      <main id="main" tabIndex={-1}>
        <Hero />
        <StartHere />
        <Thesis />
        <Pipeline />
        <Work />
        <Projects />
        <Skills />
        <Methods />
        <Repos />
        <Ventures />
        <Recognition />
        <Education />
      </main>

      <Contact />
    </SiteChrome>
  );
}
