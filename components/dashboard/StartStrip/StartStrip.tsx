"use client";

import { useRef } from "react";
import { ACCEPTED_FILE_INPUT } from "@/config";

interface Props {
  creating: boolean;
  importing: boolean;
  onCreate: () => void;
  onImport: (file: File) => void;
}

/** "Start a new document" row: a blank page and an import page, like a document home screen. */
export function StartStrip({ creating, importing, onCreate, onImport }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const tile = "group flex flex-col items-start gap-2 text-left disabled:opacity-60";
  const page =
    "grid h-[164px] w-[128px] place-items-center rounded border border-line bg-sheet transition group-hover:border-accent group-focus-visible:border-accent";

  return (
    <section aria-label="Start a new document" className="bg-[#f1f3f4]">
      <div className="mx-auto max-w-[1100px] px-4 py-5 sm:px-6">
        <h2 className="mb-3 text-base text-ink">Start a new document</h2>
        <div className="flex gap-5">
          <button type="button" className={tile} onClick={onCreate} disabled={creating}>
            <span className={page}>
              <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
                <path d="M20 8v24M8 20h24" stroke="#0b57d0" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-sm font-medium">{creating ? "Creating..." : "Blank document"}</span>
          </button>
          <button type="button" className={tile} onClick={() => input.current?.click()} disabled={importing}>
            <span className={page}>
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#18212d"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M12 15V4m0 0-4 4m4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="4" y="14" width="16" height="6" rx="1.5" fill="#8ab4f8" stroke="none" />
              </svg>
            </span>
            <span className="text-sm font-medium">{importing ? "Importing..." : "Import a file"}</span>
            <span className="-mt-1.5 text-xs text-muted">.txt, .md or .docx</span>
          </button>
          <input
            ref={input}
            type="file"
            accept={ACCEPTED_FILE_INPUT}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) onImport(file);
            }}
          />
        </div>
      </div>
    </section>
  );
}
