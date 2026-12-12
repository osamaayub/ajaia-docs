// What the PDF and Word exporters share: reading the editor's JSON.
import type { JSONContent } from "@tiptap/core";

export interface Picture {
  /** data:image/png;base64,... */
  dataUrl: string;
  width: number;
  height: number;
}
export type Pictures = Map<string, Picture>;

export interface Run {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  highlight?: boolean;
  code?: boolean;
  link?: string;
  /** From the toolbar's text style: a font name, a size in points and a #rrggbb colour. */
  font?: string;
  size?: number;
  color?: string;
}

/** A CSS colour from the editor (#rgb, #rrggbb or rgb()) as #rrggbb, or undefined. */
export function hexColor(css: unknown): string | undefined {
  if (typeof css !== "string") return undefined;
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(css);
  if (short) return `#${short.slice(1).map((c) => c + c).join("")}`.toLowerCase();
  if (/^#[0-9a-f]{6}$/i.test(css)) return css.toLowerCase();
  const rgb = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i.exec(css);
  return rgb ? `#${rgb.slice(1).map((n) => Math.min(255, +n).toString(16).padStart(2, "0")).join("")}` : undefined;
}

function textStyle(attrs: Record<string, unknown> | undefined): Pick<Run, "font" | "size" | "color"> {
  if (!attrs) return {};
  const font = typeof attrs.fontFamily === "string" ? attrs.fontFamily.replace(/["']/g, "").trim() : "";
  const size = typeof attrs.fontSize === "string" ? parseFloat(attrs.fontSize) : NaN;
  return { font: font || undefined, size: size > 0 ? size : undefined, color: hexColor(attrs.color) };
}

/** The text of a paragraph. Suggested insertions are left out: they are not accepted yet. */
export function textRuns(node: JSONContent): Run[] {
  return (node.content ?? []).flatMap((child): Run[] => {
    if (child.type === "hardBreak") return [{ text: "\n" }];
    const marks = new Map((child.marks ?? []).map((m) => [m.type, m]));
    if (!child.text || marks.has("insertion")) return [];
    return [
      {
        text: child.text,
        bold: marks.has("bold"),
        italic: marks.has("italic"),
        underline: marks.has("underline"),
        strike: marks.has("strike"),
        highlight: marks.has("highlight"),
        code: marks.has("code"),
        link: marks.get("link")?.attrs?.href,
        ...textStyle(marks.get("textStyle")?.attrs),
      },
    ];
  });
}

/** Scales a picture down to the page, never up. */
export function fit(picture: Picture, maxWidth: number, requested?: number | null) {
  const width = Math.min(requested || picture.width, maxWidth);
  return { width, height: Math.round((picture.height * width) / picture.width) };
}

export function imageSources(node: JSONContent): string[] {
  const own = node.type === "image" && node.attrs?.src ? [node.attrs.src as string] : [];
  return [...own, ...(node.content ?? []).flatMap(imageSources)];
}
