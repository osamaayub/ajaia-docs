import { authedRoute, ok } from "@/server/route";
import { HttpError } from "@/server/http";
import { authorize } from "@/server/documents";
import { saveImage } from "@/server/images";
import { MAX_IMAGE_BYTES } from "@/config";

export const runtime = "nodejs";

export const POST = authedRoute<{ id: string }>(async ({ req, user, params }) => {
  const doc = await authorize(params.id, user.id, "edit", "You have view-only access to this document");
  const form = await req.formData().catch(() => {
    throw new HttpError(400, "Expected a file upload");
  });
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) throw new HttpError(400, "No image was uploaded");
  if (file.size > MAX_IMAGE_BYTES) throw new HttpError(400, "Image is too large. The limit is 2 MB.");
  return ok({ src: await saveImage(user.id, doc.id, Buffer.from(await file.arrayBuffer())) }, 201);
});
