"use client";

import { useRef } from "react";
import { ACCEPTED_FILE_INPUT, DOC_TEMPLATES, type DocTemplate } from "@/config";
import { PageThumbnail } from "@/components/ui";

interface Props {
  busy: boolean;
  importing: boolean;
  onCreate: (template?: DocTemplate) => void;
  onImport: (file: File) => void;
}

const tile = "group flex w-[132px] shrink-0 flex-col gap-1.5 text-left disabled:opacity-60";
const page = "h-[170px] w-[132px] overflow-hidden rounded border border-line bg-sheet transition group-hover:border-accent group-focus-visible:border-accent";

/** "Start a new document": blank page, file import and starter templates. */
export function StartStrip({ busy, importing, onCreate, onImport }: Props) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <section id="templates" aria-label="Start a new document" className="scroll-mt-16 bg-[#f1f3f4]">
      <div className="mx-auto max-w-[1100px] px-4 py-5 sm:px-6">
        <h2 className="mb-3 text-base text-ink">Start a new document</h2>
        <div className="flex gap-4 overflow-x-auto pb-1">
          <button type="button" className={tile} onClick={() => onCreate()} disabled={busy}>
            <span className={`${page} grid place-items-center`}>
              <svg width="44" height="44" viewBox="0 0 40 40" aria-hidden="true">
                <path d="M20 6v28M6 20h28" stroke="#0b57d0" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-sm font-medium">Blank document</span>
          </button>
          {DOC_TEMPLATES.map((t) => (
            <button key={t.id} type="button" className={tile} onClick={() => onCreate(t)} disabled={busy} aria-label={`New document from template: ${t.name}`}>
              <span className={page}>
                <PageThumbnail html={t.html} />
              </span>
              <span className="text-sm font-medium">{t.name}</span>
              <span className="-mt-1.5 text-xs text-muted">{t.variant}</span>
            </button>
          ))}
          <button type="button" className={tile} onClick={() => input.current?.click()} disabled={importing}>
            <span className={`${page} grid place-items-center`}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0b57d0" strokeWidth="1.6" aria-hidden="true">
                <path d="M12 15V4m0 0-4 4m4-4 4 4M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" strokeLinecap="round" strokeLinejoin="round" />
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
