import Link from "next/link";
import type { DocSummary } from "@/types";
import { can } from "@/lib/access";
import { formatUpdated } from "@/lib/format";
import { Icon, Menu, PageThumbnail, type MenuAction } from "@/components/ui";

export interface DocActions {
  onRename?: (doc: DocSummary) => void;
  onDelete?: (doc: DocSummary) => void;
}

const SharedIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.5 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 13c-3 0-7 1.5-7 4.5V20h14v-2.5C16 14.5 12 13 9 13Zm7.5 0c-.4 0-.9 0-1.4.1 1.2.9 1.9 2.4 1.9 4.4V20h5v-2.5c0-3-3.5-4.5-5.5-4.5Z" />
  </svg>
);

export function docMenuActions(doc: DocSummary, { onRename, onDelete }: DocActions): MenuAction[] {
  const actions: MenuAction[] = [
    { id: "open-tab", label: "Open in new tab", icon: <Icon name="external" size={16} />, onSelect: () => window.open(`/docs/${doc.id}`, "_blank", "noopener") },
  ];
  if (onRename && can(doc.role, "rename")) actions.push({ id: "rename", label: "Rename", icon: <Icon name="pencil" size={16} />, onSelect: () => onRename(doc) });
  if (onDelete && can(doc.role, "delete")) actions.push({ id: "delete", label: "Remove", icon: <Icon name="trash" size={16} />, danger: true, onSelect: () => onDelete(doc) });
  return actions;
}

/** A document as a page thumbnail with title, owner and last change, like a document home screen. */
export function DocumentCard({ doc, ...actions }: { doc: DocSummary } & DocActions) {
  const shared = doc.role !== "owner";
  return (
    <li className="group">
      <Link
        href={`/docs/${doc.id}`}
        className="block overflow-hidden rounded-md border border-line bg-sheet transition hover:border-accent focus-visible:border-accent"
      >
        <div className="aspect-[17/22] border-b border-line">
          <PageThumbnail html={doc.previewHtml} />
        </div>
        <div className="px-3.5 pb-2 pt-3">
          <p className="truncate text-sm font-medium text-ink" title={doc.title}>{doc.title}</p>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-accent text-white">
              <Icon name="file" size={14} />
            </span>
            {shared && (
              <span className="text-ink-soft" title={`Shared with you by ${doc.ownerName}`}>
                <SharedIcon />
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">
              {shared ? `${doc.ownerName} · ${doc.role === "editor" ? "Can edit" : "Can view"}` : `Edited ${formatUpdated(doc.updatedAt)}`}
            </span>
            <span onClick={(e) => e.preventDefault()}>
              <Menu label={`More actions for ${doc.title}`} trigger={<Icon name="more" size={18} />} actions={docMenuActions(doc, actions)} />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
