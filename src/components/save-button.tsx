"use client";

import { toggleSaved, useSaved } from "@/lib/saved";

import { HeartIcon } from "./icons";

export function SaveButton({ slug, name }: { slug: string; name: string }) {
  const saved = useSaved().includes(slug);
  return (
    <button type="button" className="heart" aria-pressed={saved} aria-label={`Save ${name}`} onClick={() => toggleSaved(slug)}>
      <HeartIcon />
    </button>
  );
}
