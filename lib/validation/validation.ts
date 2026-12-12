import { z } from "zod";
import { MAX_COMMENT_LENGTH, MAX_CONTENT_BYTES, MAX_QUOTE_LENGTH, MAX_SYNC_UPDATE_CHARS, MAX_TITLE_LENGTH, MAX_VERSION_NAME_LENGTH } from "@/config";

export const titleSchema = z
  .string()
  .trim()
  .min(1, "Title cannot be empty")
  .max(MAX_TITLE_LENGTH, `Title must be ${MAX_TITLE_LENGTH} characters or fewer`);

export const contentSchema = z
  .string()
  .refine((s) => new TextEncoder().encode(s).length <= MAX_CONTENT_BYTES, "Document is too large (max 1 MB)");

export const createDocumentSchema = z.object({
  title: titleSchema.optional(),
  content: contentSchema.optional(),
});

export const updateDocumentSchema = z
  .object({
    title: titleSchema.optional(),
    content: contentSchema.optional(),
    // Sent by the editor while co-editing. A save without them replaces the shared state.
    epoch: z.number().int().min(0).optional(),
    syncCursor: z.number().int().min(0).optional(),
  })
  .refine((v) => v.title !== undefined || v.content !== undefined, "Nothing to update");

export const shareSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  role: z.enum(["viewer", "commenter", "editor"]).default("editor"),
});

export const documentIdSchema = z.uuid("Invalid document id");

const commentBody = z
  .string()
  .trim()
  .min(1, "Comment cannot be empty")
  .max(MAX_COMMENT_LENGTH, `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer`);

export const commentSchema = z.object({
  body: commentBody,
  /** The selected text the comment is about. Replies have no quote of their own. */
  quote: z.string().max(MAX_QUOTE_LENGTH, "Select a shorter piece of text to comment on").optional(),
  position: z.number().int().min(0).optional(),
  parentId: z.uuid("Invalid comment id").optional(),
});

export const resolveCommentSchema = z.object({ resolved: z.boolean() });

export const versionNameSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Give the version a name")
    .max(MAX_VERSION_NAME_LENGTH, `Name must be ${MAX_VERSION_NAME_LENGTH} characters or fewer`),
});

const base64 = (max: number) => z.string().max(max, "Change is too large").regex(/^[A-Za-z0-9+/]*={0,2}$/, "Invalid encoding");

export const syncSchema = z.object({
  clientId: z.number().int().min(0),
  epoch: z.number().int().min(0),
  since: z.number().int().min(0),
  updates: base64(MAX_SYNC_UPDATE_CHARS).optional(),
  seed: z.boolean().optional(),
  editing: z.boolean().optional(),
  awareness: base64(4000).optional(),
  leaving: z.boolean().optional(),
});

export const imageIdSchema = z.uuid("Invalid image id");

export const commentIdSchema = z.uuid("Invalid comment id");
export const versionIdSchema = z.coerce.number().int().positive();
