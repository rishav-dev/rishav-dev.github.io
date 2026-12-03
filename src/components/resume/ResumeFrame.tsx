"use client";

import SiteChrome from "@/components/chrome/SiteChrome";

/** Site chrome for the resume pages: nav, search, the assistant, and the page padding. */
export default function ResumeFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteChrome>
        <main id="main" tabIndex={-1} className="rf">
          {children}
        </main>
      </SiteChrome>

      <style jsx>{`
        .rf {
          padding-block: calc(var(--bar-h) + 3rem) 6rem;
          min-height: 100svh;
        }
      `}</style>
    </>
  );
}
