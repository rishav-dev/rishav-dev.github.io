"use client";

import { useEffect } from "react";

/** Forwards an old resume address to /resume/, with a link in case scripts are off. */
export default function ResumeMoved() {
  useEffect(() => {
    window.location.replace("/resume/");
  }, []);

  return (
    <main id="main" style={{ padding: "8rem 1.5rem", maxWidth: "40rem", margin: "0 auto" }}>
      <meta httpEquiv="refresh" content="0; url=/resume/" />
      <p className="t-label">Resume</p>
      <p className="t-body" style={{ marginTop: "1rem" }}>
        There&rsquo;s one resume now. <a href="/resume/" style={{ color: "rgb(var(--cyan))" }}>Go to the resume</a>.
      </p>
    </main>
  );
}
