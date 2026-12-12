import Link from "next/link";
import type { DocSummary } from "@/types";
import { can } from "@/lib/access";
import { formatUpdated } from "@/lib/format";
import { Glyph, Icon, Menu, PageThumbnail, type MenuAction, ROLE_LABELS } from "@/components/ui";

export interface DocActions {
  onRename?: (doc: DocSummary) => void;
  onDelete?: (doc: DocSummary) => void;
}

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
        <div className="h-36 border-b border-line sm:h-45">
          <PageThumbnail html={doc.previewHtml} />
        </div>
        <div className="px-2.5 pb-1 pt-3 sm:pl-4 sm:pr-1.5 sm:pt-4">
          <p className="truncate text-sm font-medium text-ink" title={doc.title}>{doc.title}</p>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <Glyph name="description" className="shrink-0 text-[#4285f4]" />
            {shared && (
              <span className="text-ink-soft" title={`Shared with you by ${doc.ownerName}`}>
                <Glyph name="people" size={18} />
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">
              {shared ? `${doc.ownerName} · ${ROLE_LABELS[doc.role]}` : `Edited ${formatUpdated(doc.updatedAt)}`}
            </span>
            <span onClick={(e) => e.preventDefault()}>
              <Menu label={`More actions for ${doc.title}`} trigger={<Glyph name="moreVert" size={20} />} actions={docMenuActions(doc, actions)} />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
