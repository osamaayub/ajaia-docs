import sanitizeHtml from "sanitize-html";

// Only the tags and attributes the editor can produce. Everything else is removed
// before it is stored, so saved documents can never carry scripts or event handlers.
const ALLOWED_TAGS = [
  "p", "br", "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "del", "mark", "code", "pre", "blockquote",
  "ul", "ol", "li", "hr", "a", "label", "input", "span", "div", "ins",
  "img", "table", "colgroup", "col", "tbody", "thead", "tr", "th", "td",
];

const IMAGE_SRC = /^\/api\/images\/[0-9a-f-]{36}$/;
const ALIGN = [/^(left|center|right|justify)$/];
// Attributes of a pending suggestion (suggestion mode).
const SUGGESTION = ["data-suggestion-id", "data-author-id", "data-author-name"];

export function sanitizeDocumentHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      ins: SUGGESTION,
      img: ["src", "alt", "title", "width", "height"],
      th: ["colspan", "rowspan", "colwidth"],
      td: ["colspan", "rowspan", "colwidth"],
      del: SUGGESTION,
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
    // Only pictures uploaded to this app: no tracking pixels or data URLs.
    exclusiveFilter: (frame) => frame.tag === "img" && !IMAGE_SRC.test(frame.attribs.src ?? ""),
    transformTags: {
      h4: "h3",
      h5: "h3",
      h6: "h3",
      b: "strong",
      i: "em",
      // A suggested deletion stays <del>; a plain <del> is ordinary strikethrough.
      del: (_tag, attribs) => ({ tagName: attribs["data-suggestion-id"] ? "del" : "s", attribs }),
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
