"use client";

import { useRouter } from "next/navigation";

/** Sorting as one small menu. The choice lives in the address, so it survives sharing and going back. */
export function SortPicker({ value, choices }: { value: string; choices: { sort: string; label: string; href: string }[] }) {
  const router = useRouter();
  return (
    <label className="sort">
      Sort by
      <select value={value} onChange={(event) => router.push(choices.find((c) => c.sort === event.target.value)?.href ?? "/products", { scroll: false })}>
        {choices.map((c) => <option key={c.sort} value={c.sort}>{c.label}</option>)}
      </select>
    </label>
  );
}
