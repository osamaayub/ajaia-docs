"use client";

import { Fragment } from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import { Icon } from "@/components/ui";
import { BLOCK_TYPES, TOOLBAR_GROUPS, type ToolbarUi } from "./toolbar.config";
import { BlockTypeSelect } from "./BlockTypeSelect";
import { ToolButton } from "./ToolButton";
import { ZoomSelect } from "./ZoomSelect";

const ALL_ITEMS = TOOLBAR_GROUPS.flat();
const Divider = () => <span className="mx-1 h-5 w-px shrink-0 bg-ink/15" aria-hidden="true" />;

interface Props {
  editor: Editor;
  ui: ToolbarUi;
  zoom: number;
  onZoom: (z: number) => void;
  /** In Suggesting mode only text can change, so formatting is turned off. */
  suggesting?: boolean;
}

const ALLOWED_WHEN_SUGGESTING = new Set(["undo", "redo", "print"]);

export function EditorToolbar({ editor, ui, zoom, onZoom, suggesting = false }: Props) {
  // Re-render only when an active or disabled state actually changes.
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: BLOCK_TYPES.find((b) => b.isActive(e))?.id ?? "paragraph",
      items: Object.fromEntries(
        ALL_ITEMS.map((item) => [item.id, { active: item.isActive?.(e) ?? false, disabled: item.isDisabled?.(e) ?? false }]),
      ),
    }),
  });

  return (
    <div role="toolbar" aria-label="Formatting" className="flex shrink-0 items-center gap-0.5">
      {TOOLBAR_GROUPS.map((group, i) => (
        <Fragment key={i}>
          {i > 0 && <Divider />}
          {i === 1 && (
            <>
              <ZoomSelect zoom={zoom} onZoom={onZoom} />
              <Divider />
              <fieldset disabled={suggesting} className="contents disabled:[&_button]:opacity-40">
                <BlockTypeSelect editor={editor} activeId={state.block} />
              </fieldset>
              <Divider />
            </>
          )}
          {group.map((item) => (
            <ToolButton
              key={item.id}
              label={item.label}
              active={state.items[item.id]?.active}
              disabled={state.items[item.id]?.disabled || (suggesting && !ALLOWED_WHEN_SUGGESTING.has(item.id))}
              onClick={() => item.run(editor, ui)}
            >
              <Icon name={item.icon} />
            </ToolButton>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
