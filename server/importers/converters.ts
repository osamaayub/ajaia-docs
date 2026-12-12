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

/** Stores a picture found in a file and returns its address, or null to leave it out. */
export type StoreImage = (data: Buffer) => Promise<string | null>;

export async function docxToHtml(data: Buffer, storeImage?: StoreImage): Promise<string> {
  const convertImage = mammoth.images.imgElement(async (image) => ({
    src: (storeImage && (await storeImage(Buffer.from(await image.readAsBase64String(), "base64")))) || "",
  }));
  const result = await mammoth.convertToHtml({ buffer: data }, { convertImage });
  return result.value || "<p></p>";
}
