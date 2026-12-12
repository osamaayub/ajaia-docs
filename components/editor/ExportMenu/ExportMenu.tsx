"use client";

import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { downloadText, htmlToMarkdown, safeFilename, toHtmlDocument } from "@/lib/export";
import { Button, Icon, useToast } from "@/components/ui";

export function ExportMenu({ editor, title }: { editor: Editor | null; title: string }) {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  function exportAs(kind: "md" | "html") {
    if (!editor) return;
    const html = editor.getHTML();
    const name = safeFilename(title);
    if (kind === "md") downloadText(`${name}.md`, `# ${title}\n\n${htmlToMarkdown(html)}`, "text/markdown");
    else downloadText(`${name}.html`, toHtmlDocument(title, html), "text/html");
    setOpen(false);
    toast(`Exported ${name}.${kind}`);
  }

  return (
    <div ref={ref} className="relative">
      <Button size="sm" variant="ghost" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open} disabled={!editor}>
        <Icon name="download" size={16} />
        <span className="hidden sm:inline">Export</span>
      </Button>
      {open && (
        <div role="menu" className="animate-dialog-in absolute right-0 z-40 mt-2 w-48 rounded-lg border border-line bg-sheet p-1 shadow-lg">
          <button role="menuitem" type="button" onClick={() => exportAs("md")} className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-desk">
            Markdown (.md)
          </button>
          <button role="menuitem" type="button" onClick={() => exportAs("html")} className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-desk">
            Web page (.html)
          </button>
        </div>
      )}
    </div>
  );
}
