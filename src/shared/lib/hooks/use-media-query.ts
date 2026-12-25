"use client";

import { useSyncExternalStore } from "react";

/**
 * Reactive media query hook using `useSyncExternalStore` for SSR safety.
 */
export function useMediaQuery(query: string, defaultState = false): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    () => {
      if (typeof window === "undefined") return defaultState;
      return window.matchMedia(query).matches;
    },
    () => defaultState
  );
}
