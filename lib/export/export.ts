import TurndownService from "turndown";

const turndown = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });
// Tiptap stores underline as <u>; Markdown has no underline, so keep the text only.
turndown.addRule("underline", { filter: ["u"], replacement: (content) => content });
turndown.addRule("strike", { filter: ["s", "del"], replacement: (content) => `~~${content}~~` });

// Tables in the GitHub style. The first row is the header, as Markdown requires one.
turndown.addRule("table", {
  filter: "table",
  replacement: (_content, node) => {
    const rows = Array.from((node as HTMLElement).querySelectorAll("tr")).map((row) =>
      Array.from(row.querySelectorAll("th, td")).map((cell) =>
        turndown.turndown(cell.innerHTML).replace(/\s*\n\s*/g, " ").replace(/\|/g, "\\|"),
      ),
    );
    if (!rows.length) return "";
    const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
    return `\n\n${[line(rows[0]), line(rows[0].map(() => "---")), ...rows.slice(1).map(line)].join("\n")}\n\n`;
  },
});

export function htmlToMarkdown(html: string): string {
  return turndown.turndown(html).trim() + "\n";
}

export function toHtmlDocument(title: string, bodyHtml: string): string {
  const safeTitle = title.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]!);
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${safeTitle}</title>\n</head>\n<body>\n<h1>${safeTitle}</h1>\n${bodyHtml}\n</body>\n</html>\n`;
}

export function safeFilename(title: string): string {
  return title.replace(/[^\p{L}\p{N} _.-]+/gu, "").trim().slice(0, 100) || "document";
}

/** Triggers a browser download of a text file. */
export function downloadText(filename: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
