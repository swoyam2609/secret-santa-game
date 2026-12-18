"use client";

import { useSyncExternalStore } from "react";

const KEY = "santa:name";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return localStorage.getItem(KEY) ?? "";
}

function getServerSnapshot() {
  return "";
}

/** Display name persisted in localStorage, hydration-safe. */
export function useStoredName(): [string, (value: string) => void] {
  const name = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function setName(value: string) {
    localStorage.setItem(KEY, value);
    for (const listener of listeners) listener();
  }

  return [name, setName];
}
