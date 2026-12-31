"use client";

import { useSyncExternalStore } from "react";

// Saved items live in this browser only. Each one is the last part of a product's web address.
const KEY = "saved-items";
const EVENT = "saved-items-changed";
const NONE: string[] = [];
let raw: string | null = null;
let list = NONE;

function read(): string[] {
  let now: string | null = null;
  try {
    now = window.localStorage.getItem(KEY);
  } catch {
    return list;
  }
  if (now !== raw) {
    raw = now;
    try {
      const value: unknown = JSON.parse(now ?? "[]");
      list = Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, 60) : NONE;
    } catch {
      list = NONE;
    }
  }
  return list;
}

function listen(run: () => void) {
  window.addEventListener(EVENT, run);
  window.addEventListener("storage", run);
  return () => {
    window.removeEventListener(EVENT, run);
    window.removeEventListener("storage", run);
  };
}

export function useSaved(): string[] {
  return useSyncExternalStore(listen, read, () => NONE);
}

export function toggleSaved(slug: string) {
  const now = read();
  const next = now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    list = next; // Private mode: kept until the page closes.
  }
  window.dispatchEvent(new Event(EVENT));
}
