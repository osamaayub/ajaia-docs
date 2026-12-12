import { authedRoute, ok } from "@/server/route";
import { HttpError } from "@/server/http";
import { fileToHtml, MAX_UPLOAD_BYTES, titleFromFilename } from "@/server/importers";
import { authorize, createDocument } from "@/server/documents";
import { saveImage } from "@/server/images";
import { sanitizeDocumentHtml } from "@/lib/sanitize";

export const runtime = "nodejs";

/**
 * POST multipart form with a "file" field.
 *   ?mode=new     (default) creates a new document from the file
 *   ?mode=convert returns the converted HTML so the editor can insert it into the open draft
 *                 (&documentId= the open document, so pictures in a .docx belong to it)
 */
export const POST = authedRoute(async ({ req, user }) => {
  const query = new URL(req.url).searchParams;
  const mode = query.get("mode") ?? "new";
  const target = query.get("documentId");
  const into = target ? (await authorize(target, user.id, "edit", "You have view-only access to this document")).id : null;

  const form = await req.formData().catch(() => {
    throw new HttpError(400, "Expected a file upload");
  });
  const file = form.get("file");
  if (!(file instanceof File)) throw new HttpError(400, "No file was uploaded");
  if (file.size === 0) throw new HttpError(400, "The file is empty");
  if (file.size > MAX_UPLOAD_BYTES) throw new HttpError(400, "File is too large. The limit is 2 MB.");

  const data = Buffer.from(await file.arrayBuffer());
  // Pictures that are too large or of an unsupported type are left out, not a failed import.
  const storeImage = (image: Buffer) => saveImage(user.id, into, image).catch(() => null);
  const html = sanitizeDocumentHtml(await fileToHtml(file.name, data, storeImage));
  if (mode === "convert") return ok({ html });

  const id = await createDocument(user.id, titleFromFilename(file.name), html);
  return ok({ id }, 201);
});
