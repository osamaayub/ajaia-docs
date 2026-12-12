"use client";

import { Glyph } from "@/components/ui";

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="relative block w-full max-w-180">
      <span className="sr-only">Search documents</span>
      <span className="pointer-events-none absolute left-3.5 top-1/2 sm:left-4 -translate-y-1/2 text-ink-soft">
        <Glyph name="search" />
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search"
        className="h-11 w-full rounded-full bg-[#e9eef6] pl-12 pr-4 text-base sm:h-12 sm:pl-14 text-ink placeholder:text-ink-soft focus:bg-sheet focus:shadow-[var(--shadow-sheet)] focus:outline-none"
      />
    </label>
  );
}
