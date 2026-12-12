import Link from "next/link";
import type { DocSummary } from "@/types";
import { formatUpdated } from "@/lib/format";
import { Avatar, RoleBadge } from "@/components/ui";

interface Props {
  doc: DocSummary;
  onDelete?: (doc: DocSummary) => void;
}

/** A document shown as a small sheet with its first lines, like a page on a desk. */
export function DocumentCard({ doc, onDelete }: Props) {
  const isOwner = doc.role === "owner";
  return (
    <li className="group relative">
      <Link
        href={`/docs/${doc.id}`}
        className="block rounded-lg border border-line bg-sheet shadow-[var(--shadow-sheet)] transition hover:-translate-y-0.5 hover:border-ink-soft/30"
      >
        <div className="aspect-[4/3] overflow-hidden rounded-t-lg border-b border-line bg-[linear-gradient(#fff,#fff_70%,#f7f8fa)] px-4 pt-4">
          {doc.preview ? (
            <p className="line-clamp-6 font-serif text-[12.5px] leading-[1.55] text-ink-soft">{doc.preview}</p>
          ) : (
            <p className="font-serif text-[12.5px] italic text-muted">Empty document</p>
          )}
        </div>
        <div className="space-y-1.5 px-4 py-3">
          <p className="truncate font-medium text-ink" title={doc.title}>{doc.title}</p>
          <div className="flex items-center gap-2 text-xs text-muted">
            {isOwner ? (
              <span>{doc.shareCount > 0 ? `Shared with ${doc.shareCount}` : "Only you"}</span>
            ) : (
              <span className="flex min-w-0 items-center gap-1.5">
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
          className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md border border-line bg-sheet text-muted opacity-0 transition group-hover:opacity-100 hover:text-danger focus-visible:opacity-100"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
          </svg>
        </button>
      )}
    </li>
  );
}
