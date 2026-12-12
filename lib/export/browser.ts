// The browser half of exporting: fetching pictures and saving files. The libraries are loaded
// only when someone actually exports, so they do not slow the editor down.
import type { JSONContent } from "@tiptap/core";
import { imageSources, type Pictures } from "./content";

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Every picture as PNG, which both PDF and Word accept. A picture that cannot load is left out. */
export async function loadPictures(doc: JSONContent): Promise<Pictures> {
  const pictures: Pictures = new Map();
  await Promise.all(
    [...new Set(imageSources(doc))].map(async (src) => {
      const image = new Image();
      image.src = src;
      try {
        await image.decode();
      } catch {
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext("2d")!.drawImage(image, 0, 0);
      pictures.set(src, { dataUrl: canvas.toDataURL("image/png"), width: canvas.width, height: canvas.height });
    }),
  );
  return pictures;
}

export async function downloadPdf(filename: string, title: string, doc: JSONContent) {
  const [{ buildPdfDefinition }, maker, fonts, pictures] = await Promise.all([
    import("./pdf"),
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
    loadPictures(doc),
  ]);
  const pdfMake = maker.default ?? maker;
  pdfMake.addVirtualFileSystem(((fonts as { default?: unknown }).default ?? fonts) as Record<string, string>);
  await pdfMake.createPdf(buildPdfDefinition(title, doc, pictures)).download(filename);
}

export async function downloadDocx(filename: string, title: string, doc: JSONContent) {
  const [{ buildDocx }, { Packer }, pictures] = await Promise.all([import("./docx"), import("docx"), loadPictures(doc)]);
  downloadBlob(filename, await Packer.toBlob(buildDocx(title, doc, pictures)));
}
