"use client";

import { useEffect, useState } from "react";
import { readPrefs, writePrefs, type Prefs } from "@/lib/prefs";
import { Button, Icon } from "@/components/ui";

function Choice<T extends string>({ name, label, value, options, onChange }: {
  name: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="py-3">
      <legend className="text-sm font-medium text-ink">{label}</legend>
      <div className="mt-2 flex gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm ${value === o.value ? "border-accent bg-accent-soft text-accent-strong" : "border-line text-ink-soft hover:bg-black/5"}`}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Per-browser settings for the home screen. */
export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);

  useEffect(() => {
    if (!open) return;
    setPrefs(readPrefs());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const update = (patch: Partial<Prefs>) => {
    setPrefs((p) => ({ ...p, ...patch }));
    writePrefs(patch);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="settings-title" onMouseDown={(e) => e.stopPropagation()} className="animate-dialog-in w-full max-w-md rounded-2xl bg-sheet p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 id="settings-title" className="text-lg">Settings</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/5">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="mt-2 divide-y divide-line">
          <Choice
            name="view"
            label="Show documents as"
            value={prefs.view}
            options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]}
            onChange={(view) => update({ view })}
          />
          <Choice
            name="sort"
            label="Sort documents by"
            value={prefs.sort}
            options={[{ value: "modified", label: "Last modified" }, { value: "title", label: "Title A to Z" }]}
            onChange={(sort) => update({ sort })}
          />
        </div>
        <p className="mt-2 text-xs text-muted">Saved in this browser. Changes apply right away.</p>
        <div className="mt-5 flex justify-end">
          <Button variant="primary" className="rounded-full px-6" onClick={onClose}>Done</Button>
        </div>
      </div>
    </div>
  );
}
