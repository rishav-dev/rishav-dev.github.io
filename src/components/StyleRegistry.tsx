"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useState } from "react";
import { createStyleRegistry, StyleRegistry } from "styled-jsx";

/**
 * Writes every component's styled-jsx styles into the HTML at build time.
 *
 * Without it the static pages ship with no component styles at all, and each
 * one paints unstyled until JavaScript runs, then jumps into place. With it
 * the first paint is already the finished page.
 */
export default function StyledJsxRegistry({ children }: { children: React.ReactNode }) {
  const [registry] = useState(() => createStyleRegistry());

  useServerInsertedHTML(() => {
    const styles = registry.styles();
    registry.flush();
    return <>{styles}</>;
  });

  return <StyleRegistry registry={registry}>{children}</StyleRegistry>;
}
