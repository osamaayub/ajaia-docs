import mammoth from "mammoth";
import { marked } from "marked";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Plain text: blank lines start a new paragraph, single newlines become line breaks. */
export function textToHtml(text: string): string {
  const paragraphs = text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return "<p></p>";
  return paragraphs.map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("");
}

export function markdownToHtml(md: string): string {
  return marked.parse(md, { async: false }) as string;
}

export async function docxToHtml(data: Buffer): Promise<string> {
  const result = await mammoth.convertToHtml({ buffer: data });
  return result.value || "<p></p>";
}
