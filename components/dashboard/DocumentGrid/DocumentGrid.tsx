import type { ReactNode } from "react";
import type { DocSummary } from "@/types";
import { Skeleton } from "@/components/ui";
import { DocumentCard } from "../DocumentCard";
import { DocumentRow } from "../DocumentRow";
import type { DocView } from "../DashboardToolbar";

interface Props {
  heading: string;
  description: string;
  docs: DocSummary[];
  view: DocView;
  empty: ReactNode;
  onDelete?: (doc: DocSummary) => void;
}

/** A labelled group of documents, shown as cards or rows. */
export function DocumentGrid({ heading, description, docs, view, empty, onDelete }: Props) {
  return (
    <section aria-label={heading} className="space-y-3">
      <div className="flex items-baseline gap-2">
        <h3 className="text-sm font-medium text-ink">{heading}</h3>
        <span className="text-sm text-muted">{docs.length}</span>
        <p className="ml-2 hidden text-sm text-muted sm:block">{description}</p>
      </div>
      {docs.length === 0 ? (
        empty
      ) : view === "grid" ? (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {docs.map((d) => (
            <DocumentCard key={d.id} doc={d} onDelete={onDelete} />
          ))}
        </ul>
      ) : (
        <ul className="-mx-4">
          <li aria-hidden="true" className="flex px-4 pb-1 text-xs font-medium text-muted">
            <span className="flex-1 pl-9">Title</span>
            <span className="hidden w-32 sm:block">Access</span>
            <span className="hidden w-36 md:block">Owner</span>
            <span className="w-28 text-right">Last modified</span>
            <span className="w-12" />
          </li>
          {docs.map((d) => (
            <DocumentRow key={d.id} doc={d} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function DocumentGridSkeleton() {
  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5" aria-label="Loading documents">
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className="rounded-md border border-line bg-sheet p-4">
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="mt-2 h-3 w-4/6" />
          <Skeleton className="mt-2 h-3 w-3/6" />
          <Skeleton className="mt-20 h-4 w-2/3" />
        </li>
      ))}
    </ul>
  );
}
