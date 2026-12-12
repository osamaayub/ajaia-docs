import type { ReactNode } from "react";
import type { DocSummary } from "@/types";
import { Skeleton } from "@/components/ui";
import { DocumentCard, type DocActions } from "../DocumentCard";
import { DocumentRow } from "../DocumentRow";
import type { DocView } from "../DashboardToolbar";

interface Props extends DocActions {
  docs: DocSummary[];
  view: DocView;
  empty: ReactNode;
}

/** Documents shown as page cards or as rows. */
export function DocumentGrid({ docs, view, empty, ...actions }: Props) {
  if (docs.length === 0) return <>{empty}</>;
  if (view === "grid") {
    return (
      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
        {docs.map((d) => (
          <DocumentCard key={d.id} doc={d} {...actions} />
        ))}
      </ul>
    );
  }
  return (
    <ul className="-mx-4">
      <li aria-hidden="true" className="flex px-4 pb-1 text-xs font-medium text-muted">
        <span className="flex-1 pl-10">Title</span>
        <span className="hidden w-28 sm:block">Access</span>
        <span className="hidden w-36 md:block">Owner</span>
        <span className="w-28 text-right">Last modified</span>
        <span className="w-12" />
      </li>
      {docs.map((d) => (
        <DocumentRow key={d.id} doc={d} {...actions} />
      ))}
    </ul>
  );
}

export function DocumentGridSkeleton() {
  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5" aria-label="Loading documents">
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-md border border-line bg-sheet">
          <div className="aspect-[17/22] p-4">
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="mt-2 h-3 w-4/6" />
          </div>
          <div className="border-t border-line p-3"><Skeleton className="h-4 w-2/3" /></div>
        </li>
      ))}
    </ul>
  );
}
