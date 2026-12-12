"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/react";
import { downloadText, htmlToMarkdown, safeFilename, toHtmlDocument } from "@/lib/export";
import { Button } from "@/components/ui";

export function ExportMenu({ editor, title }: { editor: Editor | null; title: string }) {
  const [open, setOpen] = useState(false);

  function exportAs(kind: "md" | "html") {
    if (!editor) return;
    const html = editor.getHTML();
    const name = safeFilename(title);
    if (kind === "md") downloadText(`${name}.md`, `# ${title}\n\n${htmlToMarkdown(html)}`, "text/markdown");
    else downloadText(`${name}.html`, toHtmlDocument(title, html), "text/html");
    setOpen(false);
  }

  return (
    <div className="relative">
      <Button onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open} disabled={!editor}>
        Export
      </Button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-1 w-44 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
          <button role="menuitem" type="button" onClick={() => exportAs("md")} className="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-50">
            Markdown (.md)
          </button>
          <button role="menuitem" type="button" onClick={() => exportAs("html")} className="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-50">
            Web page (.html)
          </button>
        </div>
      )}
    </div>
  );
}
