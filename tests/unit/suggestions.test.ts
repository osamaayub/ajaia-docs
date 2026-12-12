import { describe, expect, it, vi } from "vitest";
import { getSchema } from "@tiptap/core";
import { EditorState, TextSelection, type Plugin, type Transaction } from "@tiptap/pm/state";
import { createExtensions } from "@/components/editor/extensions/extensions";
import { SuggestionMode, type SuggestionStorage } from "@/components/editor/extensions/suggestions";
import { listSuggestions, resolveSuggestions, withoutSuggestions } from "@/lib/suggestions";

const schema = getSchema(createExtensions(true));
const paragraph = (text: string) => schema.node("paragraph", null, text ? [schema.text(text)] : []);

function start(text: string, active = true) {
  const storage: SuggestionStorage = { active, author: { id: "u_bob", name: "Bob" }, onBlocked: vi.fn() };
  const plugins = (SuggestionMode.config.addProseMirrorPlugins as (this: unknown) => Plugin[]).call({ storage });
  let state = EditorState.create({ schema, doc: schema.node("doc", null, [paragraph(text)]), plugins });
  return {
    storage,
    get state() {
      return state;
    },
    apply: (make: (s: EditorState) => Transaction) => {
      state = state.apply(make(state));
    },
    select: (from: number, to = from) => {
      state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, from, to)));
    },
    /** Text with insertions as [+x] and deletions as [-x]. */
    view() {
      let out = "";
      state.doc.descendants((node) => {
        if (!node.isText) return;
        const names = node.marks.map((m) => m.type.name);
        out += names.includes("deletion") ? `[-${node.text}]` : names.includes("insertion") ? `[+${node.text}]` : node.text;
      });
      return out;
    },
  };
}

describe("suggestion mode", () => {
  it("marks typed text and keeps consecutive letters as one suggestion", () => {
    const doc = start("Hello");
    doc.select(6);
    for (const letter of " you") doc.apply((s) => s.tr.insertText(letter));
    expect(doc.view()).toBe("Hello[+ you]");
    expect(listSuggestions(doc.state.doc)).toHaveLength(1);
  });

  it("strikes deleted text instead of removing it, and keeps the cursor moving with Backspace", () => {
    const doc = start("Hello");
    doc.select(6);
    doc.apply((s) => s.tr.delete(5, 6));
    doc.apply((s) => s.tr.delete(s.selection.from - 1, s.selection.from));
    expect(doc.view()).toBe("Hel[-lo]");
    expect(doc.state.selection.from).toBe(4);
    expect(listSuggestions(doc.state.doc)).toMatchObject([{ deleted: "lo", inserted: "", authorName: "Bob" }]);
  });

  it("really removes your own unaccepted text", () => {
    const doc = start("Hi");
    doc.select(3);
    doc.apply((s) => s.tr.insertText("!!"));
    doc.apply((s) => s.tr.delete(4, 5));
    expect(doc.view()).toBe("Hi[+!]");
  });

  it("shows a replacement as one suggestion that can be accepted or rejected", () => {
    const doc = start("Ship Friday");
    doc.select(6, 12);
    doc.apply((s) => s.tr.insertText("Monday"));
    expect(doc.view()).toBe("Ship [-Friday][+Monday]");
    const [only, ...more] = listSuggestions(doc.state.doc);
    expect(more).toHaveLength(0);
    expect(resolveSuggestions(doc.state, only.id, true).doc.textContent).toBe("Ship Monday");
    expect(resolveSuggestions(doc.state, only.id, false).doc.textContent).toBe("Ship Friday");
    const rejected = doc.state.apply(resolveSuggestions(doc.state, null, false));
    expect(listSuggestions(rejected.doc)).toHaveLength(0);
  });

  it("refuses changes it cannot show as a suggestion", () => {
    const doc = start("Hello");
    doc.apply((s) => s.tr.split(3));
    doc.apply((s) => s.tr.addMark(1, 6, s.schema.marks.bold.create()));
    expect(doc.state.doc.childCount).toBe(1);
    expect(doc.view()).toBe("Hello");
    expect(doc.storage.onBlocked).toHaveBeenCalledTimes(2);
  });

  it("changes nothing in Editing mode", () => {
    const doc = start("Hello", false);
    doc.apply((s) => s.tr.delete(1, 6).insertText("Bye", 1));
    expect(doc.view()).toBe("Bye");
  });

  it("leaves pending suggestions out of exports", () => {
    const html = '<p>Ship <del data-suggestion-id="a">Friday</del><ins data-suggestion-id="a">Monday</ins> <s>old</s></p>';
    expect(withoutSuggestions(html)).toBe("<p>Ship Friday <s>old</s></p>");
  });
});
