import "server-only";
import { MAX_TITLE_LENGTH, MAX_UPLOAD_BYTES, SUPPORTED_IMPORT_EXTENSIONS } from "@/config";
import { docxToHtml, markdownToHtml, textToHtml, type StoreImage } from "./converters";

export class ImportError extends Error {}

function extensionOf(filename: string): string {
  const i = filename.lastIndexOf(".");
  return i === -1 ? "" : filename.slice(i).toLowerCase();
}

export function titleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").trim();
  return (base || "Imported document").slice(0, MAX_TITLE_LENGTH);
}

/** Converts an uploaded file into HTML the editor can load. */
export async function fileToHtml(filename: string, data: Buffer, storeImage?: StoreImage): Promise<string> {
  if (data.byteLength > MAX_UPLOAD_BYTES) {
    throw new ImportError("File is too large. The limit is 2 MB.");
  }
  const ext = extensionOf(filename);
  switch (ext) {
    case ".txt":
      return textToHtml(data.toString("utf8"));
    case ".md":
      return markdownToHtml(data.toString("utf8"));
    case ".docx":
      try {
        return await docxToHtml(data, storeImage);
      } catch {
        throw new ImportError("Could not read this .docx file. Is it a valid Word document?");
      }
    default:
      throw new ImportError(
        `Unsupported file type "${ext || "none"}". Supported: ${SUPPORTED_IMPORT_EXTENSIONS.join(", ")}`,
      );
  }
}
