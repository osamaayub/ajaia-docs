import type { ReactNode } from "react";
import type { DocSummary } from "@/types";
import { Skeleton } from "@/components/ui";
import { DocumentCard } from "../DocumentCard";

interface Props {
  heading: string;
  description: string;
  docs: DocSummary[];
  empty: ReactNode;
  onDelete?: (doc: DocSummary) => void;
}

export function DocumentGrid({ heading, description, docs, empty, onDelete }: Props) {
  return (
    <section aria-label={heading} className="space-y-3">
      <div className="flex items-baseline gap-2">
        <h2 className="text-base font-semibold">{heading}</h2>
        <span className="text-sm text-muted">{docs.length}</span>
        <p className="ml-2 hidden text-sm text-muted sm:block">{description}</p>
      </div>
      {docs.length === 0 ? (
        empty
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {docs.map((d) => (
            <DocumentCard key={d.id} doc={d} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function DocumentGridSkeleton() {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-label="Loading documents">
      {Array.from({ length: 4 }, (_, i) => (
        <li key={i} className="rounded-lg border border-line bg-sheet p-4">
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="mt-2 h-3 w-4/6" />
          <Skeleton className="mt-2 h-3 w-3/6" />
          <Skeleton className="mt-16 h-4 w-2/3" />
        </li>
      ))}
    </ul>
  );
}
