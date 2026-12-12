import sanitizeHtml from "sanitize-html";

// Only the tags and attributes the editor can produce. Everything else is removed
// before it is stored, so saved documents can never carry scripts or event handlers.
const ALLOWED_TAGS = [
  "p", "br", "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "del", "mark", "code", "pre", "blockquote",
  "ul", "ol", "li", "hr", "a", "label", "input", "span", "div",
];

const ALIGN = [/^(left|center|right|justify)$/];

export function sanitizeDocumentHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      ol: ["start"],
      ul: ["data-type"],
      li: ["data-type", "data-checked"],
      input: ["type", "checked"],
      p: ["style"],
      h1: ["style"],
      h2: ["style"],
      h3: ["style"],
    },
    allowedStyles: { "*": { "text-align": ALIGN } },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      h4: "h3",
      h5: "h3",
      h6: "h3",
      b: "strong",
      i: "em",
      del: "s",
      // Checkboxes in saved documents may only ever be checkboxes.
      input: (_tag, attribs) => ({
        tagName: "input",
        attribs: { type: "checkbox", ...(attribs.checked !== undefined ? { checked: "checked" } : {}) },
      }),
      a: (_tag, attribs) => ({
        tagName: "a",
        attribs: { ...(attribs.href ? { href: attribs.href } : {}), target: "_blank", rel: "noopener noreferrer nofollow" },
      }),
    },
  });
}
