import sanitizeHtml from "sanitize-html";

// Only the tags and attributes the editor can produce. Everything else is removed
// before it is stored, so saved documents can never carry scripts or event handlers.
const ALLOWED_TAGS = [
  "p", "br", "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "del", "code", "pre", "blockquote",
  "ul", "ol", "li", "hr", "a",
];

export function sanitizeDocumentHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: { a: ["href"], ol: ["start"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: { h4: "h3", h5: "h3", h6: "h3", b: "strong", i: "em", del: "s" },
  });
}
