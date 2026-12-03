"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const isApple = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

/**
 * The assistant opens with Cmd+K on a Mac and Ctrl+K everywhere else, so the
 * label should match the keyboard in front of the visitor. The static HTML
 * says ⌘K and switches after hydration on other platforms.
 */
export function useAskKey() {
  return useSyncExternalStore(
    subscribe,
    () => (isApple() ? "⌘K" : "Ctrl K"),
    () => "⌘K",
  );
}
