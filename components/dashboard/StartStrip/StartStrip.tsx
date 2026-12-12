"use client";

import Link from "next/link";
import { FEATURED_TEMPLATES, type DocTemplate } from "@/config";
import { BlankPageIcon, TemplateTile } from "@/components/templates";
import { Glyph, Menu } from "@/components/ui";

interface Props {
  busy: boolean;
  onCreate: (template?: DocTemplate) => void;
  /** Hides the strip; it comes back from Settings. */
  onHide: () => void;
  /** Opens the template gallery in place. */
  onOpenGallery: () => void;
}

/** "Start a new document": a blank page and the featured templates, with a link to the full
 * template gallery and a menu to hide the strip, laid out like a word processor's home screen. */
export function StartStrip({ busy, onCreate, onHide, onOpenGallery }: Props) {
  return (
    <section id="templates" aria-label="Start a new document" className="scroll-mt-16 bg-strip">
      <div className="mx-auto max-w-home px-4 pb-6 sm:px-6 lg:px-0">
        <div className="flex h-14 items-center justify-between gap-2 sm:h-16">
          <h2 className="truncate pl-2 text-base text-ink">Start a new document</h2>
          <div className="flex shrink-0 items-center">
            <Link
              href="/?gallery=1"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return; // still opens in a new tab
                e.preventDefault();
                onOpenGallery();
              }}
              className="flex h-9 items-center gap-1 whitespace-nowrap rounded pl-3 pr-1.5 text-sm font-medium text-ink hover:bg-black/5"
            >
              Template gallery
              <Glyph name="unfoldMore" size={20} className="text-ink-soft" />
            </Link>
            <span className="mx-1 h-7 w-px bg-line sm:mx-2" aria-hidden="true" />
            <Menu
              label="More template options"
              below
              trigger={<Glyph name="moreVert" />}
              actions={[{ id: "hide", label: "Hide templates", icon: <Glyph name="visibilityOff" size={18} />, onSelect: onHide }]}
            />
          </div>
        </div>
        <div className="scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:gap-[1.1875rem] sm:px-0">
          <TemplateTile name="Blank document" icon={<BlankPageIcon />} disabled={busy} onClick={() => onCreate()} />
          {FEATURED_TEMPLATES.map((t) => (
            <TemplateTile
              key={t.id}
              name={t.name}
              variant={t.variant}
              html={t.html}
              ariaLabel={`New document from template: ${t.name}`}
              disabled={busy}
              onClick={() => onCreate(t)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
