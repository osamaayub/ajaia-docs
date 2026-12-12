import Link from "next/link";
import type { DocSummary } from "@/types";
import { formatUpdated } from "@/lib/format";
import { Avatar, Icon, RoleBadge } from "@/components/ui";

/** A document shown as a page thumbnail with its first lines, title and owner. */
export function DocumentCard({ doc, onDelete }: { doc: DocSummary; onDelete?: (doc: DocSummary) => void }) {
  const isOwner = doc.role === "owner";
  return (
    <li className="group relative">
      <Link href={`/docs/${doc.id}`} className="block overflow-hidden rounded-md border border-line bg-sheet transition hover:border-accent">
        <div className="aspect-[5/6] overflow-hidden border-b border-line px-4 pt-4">
          {doc.preview ? (
            <p className="line-clamp-[9] font-[family-name:var(--font-doc)] text-[10.5px] leading-[1.55] text-ink-soft">{doc.preview}</p>
          ) : (
            <p className="font-[family-name:var(--font-doc)] text-[10.5px] italic text-muted">Empty document</p>
          )}
        </div>
        <div className="space-y-1.5 px-3 py-2.5">
          <p className="truncate text-sm font-medium text-ink" title={doc.title}>{doc.title}</p>
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Icon name="file" size={16} className="shrink-0 text-accent" />
            {isOwner ? (
              <span className="truncate">{doc.shareCount > 0 ? `Shared with ${doc.shareCount}` : "Only you"}</span>
            ) : (
              <span className="flex min-w-0 items-center gap-1">
                <Avatar name={doc.ownerName} size="sm" />
                <span className="truncate">{doc.ownerName}</span>
              </span>
            )}
            <span className="ml-auto shrink-0">{formatUpdated(doc.updatedAt)}</span>
          </div>
          <RoleBadge role={doc.role} />
        </div>
      </Link>
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(doc)}
          aria-label={`Delete ${doc.title}`}
          title="Delete"
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full border border-line bg-sheet text-muted opacity-0 shadow-sm transition group-hover:opacity-100 hover:text-danger focus-visible:opacity-100"
        >
          <Icon name="trash" size={16} />
        </button>
      )}
    </li>
  );
}
