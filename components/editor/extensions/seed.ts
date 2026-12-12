import { generateJSON, getSchema } from "@tiptap/core";
import { prosemirrorJSONToYDoc } from "@tiptap/y-tiptap";
import * as Y from "yjs";
import { createExtensions } from "./extensions";

/** Turns the saved HTML into the first shared state of a document. */
export function seedFromHtml(html: string): Uint8Array {
  const extensions = createExtensions(true);
  const json = generateJSON(html || "<p></p>", extensions);
  // The editor wants a paragraph at the end. Putting it in the seed stops each person adding their own.
  if (json.content?.at(-1)?.type !== "paragraph") json.content = [...(json.content ?? []), { type: "paragraph" }];
  return Y.encodeStateAsUpdate(prosemirrorJSONToYDoc(getSchema(extensions), json, "default"));
}
