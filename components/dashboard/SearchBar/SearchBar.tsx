"use client";

import { Icon } from "@/components/ui";

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="relative block w-full max-w-[720px]">
      <span className="sr-only">Search documents</span>
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft">
        <Icon name="search" size={20} />
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search"
        className="h-12 w-full rounded-full bg-[#e9eef6] pl-14 pr-4 text-base text-ink placeholder:text-ink-soft focus:bg-sheet focus:shadow-[var(--shadow-sheet)] focus:outline-none"
      />
    </label>
  );
}
