import Link from "next/link";
import type { DocSummary } from "@/types";
import { formatUpdated } from "@/lib/format";
import { Button, RoleBadge } from "@/components/ui";

interface Props {
  title: string;
  docs: DocSummary[];
  emptyText: string;
  onDelete?: (doc: DocSummary) => void;
}

export function DocumentList({ title, docs, emptyText, onDelete }: Props) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
        {title} <span className="font-normal">({docs.length})</span>
      </h2>
      {docs.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
          {emptyText}
        </p>
      ) : (
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
              <Link href={`/docs/${d.id}`} className="min-w-0 flex-1">
                <span className="block truncate font-medium text-gray-900">{d.title}</span>
                <span className="block text-xs text-gray-500">
                  {d.role === "owner"
                    ? d.shareCount > 0
                      ? `Shared with ${d.shareCount} ${d.shareCount === 1 ? "person" : "people"}`
                      : "Private"
                    : `Owned by ${d.ownerName}`}
                  {" · "}Edited {formatUpdated(d.updatedAt)}
                </span>
              </Link>
              <RoleBadge role={d.role} />
              {onDelete && (
                <Button variant="danger" onClick={() => onDelete(d)} aria-label={`Delete ${d.title}`}>
                  Delete
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
