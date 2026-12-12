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
