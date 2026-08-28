"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onStoreChange: () => void) => {
  window.addEventListener("languagechange", onStoreChange);
  return () => window.removeEventListener("languagechange", onStoreChange);
};

const getSnapshot = () => /^ja\b/.test(window.navigator.language);
const getServerSnapshot = () => true;

/**
 * Keep the server-rendered Japanese fallback hydration-safe, then follow the
 * browser language and its languagechange event on the client.
 */
export function useIsJapanese() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
