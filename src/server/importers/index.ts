import mammoth from "mammoth";
import { marked } from "marked";

export const SUPPORTED_EXTENSIONS = [".txt", ".md", ".docx"] as const;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export class ImportError extends Error {}

function extensionOf(filename: string): string {
  const i = filename.lastIndexOf(".");
  return i === -1 ? "" : filename.slice(i).toLowerCase();
}

export function titleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").trim();
  return (base || "Imported document").slice(0, 200);
}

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

/** Converts an uploaded file into HTML the editor can load. */
export async function fileToHtml(filename: string, data: Buffer): Promise<string> {
  if (data.byteLength > MAX_UPLOAD_BYTES) {
    throw new ImportError("File is too large. The limit is 2 MB.");
  }
  const ext = extensionOf(filename);
  switch (ext) {
    case ".txt":
      return textToHtml(data.toString("utf8"));
    case ".md":
      return markdownToHtml(data.toString("utf8"));
    case ".docx": {
      try {
        const result = await mammoth.convertToHtml({ buffer: data });
        return result.value || "<p></p>";
      } catch {
        throw new ImportError("Could not read this .docx file. Is it a valid Word document?");
      }
    }
    default:
      throw new ImportError(
        `Unsupported file type "${ext || "none"}". Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`,
      );
  }
}
