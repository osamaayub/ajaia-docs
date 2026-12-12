import Link from "next/link";
import type { DocSummary } from "@/types";
import { formatUpdated } from "@/lib/format";
import { Icon, RoleBadge } from "@/components/ui";

/** One document in list view: title, owner, last modified, actions. */
export function DocumentRow({ doc, onDelete }: { doc: DocSummary; onDelete?: (doc: DocSummary) => void }) {
  return (
    <li className="group relative flex items-center rounded-full hover:bg-[#e9eef6]">
      <Link href={`/docs/${doc.id}`} className="flex min-w-0 flex-1 items-center gap-4 px-4 py-2.5">
        <Icon name="file" size={20} className="shrink-0 text-accent" />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{doc.title}</span>
        <span className="hidden w-32 shrink-0 sm:block"><RoleBadge role={doc.role} /></span>
        <span className="hidden w-36 shrink-0 truncate text-sm text-muted md:block">{doc.role === "owner" ? "me" : doc.ownerName}</span>
        <span className="w-28 shrink-0 text-right text-sm text-muted">{formatUpdated(doc.updatedAt)}</span>
      </Link>
      <span className="w-12 shrink-0 pr-2">
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(doc)}
            aria-label={`Delete ${doc.title}`}
            title="Delete"
            className="grid h-9 w-9 place-items-center rounded-full text-muted opacity-0 transition group-hover:opacity-100 hover:bg-black/5 hover:text-danger focus-visible:opacity-100"
          >
            <Icon name="trash" size={18} />
          </button>
        )}
      </span>
    </li>
  );
}
