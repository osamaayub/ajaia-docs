"use client";

import { Fragment } from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import { TOOLBAR_GROUPS } from "./toolbar.config";
import { ToolButton } from "./ToolButton";

const ALL_ITEMS = TOOLBAR_GROUPS.flat();

export function EditorToolbar({ editor }: { editor: Editor }) {
  // Re-render only when an active or disabled state actually changes.
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      Object.fromEntries(
        ALL_ITEMS.map((item) => [item.id, { active: item.isActive?.(e) ?? false, disabled: item.isDisabled?.(e) ?? false }]),
      ),
  });

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5">
      {TOOLBAR_GROUPS.map((group, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="mx-1 h-5 w-px bg-gray-200" />}
          {group.map((item) => (
            <ToolButton
              key={item.id}
              label={item.label}
              active={state[item.id]?.active}
              disabled={state[item.id]?.disabled}
              onClick={() => item.run(editor)}
            >
              {item.icon}
            </ToolButton>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
