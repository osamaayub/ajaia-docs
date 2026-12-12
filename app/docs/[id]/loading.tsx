import { Skeleton } from "@/components/ui";

/** Matches the editor's own loading state so navigation feels instant. */
export default function Loading() {
  return (
    <div className="min-h-screen bg-desk">
      <div className="flex h-16 items-center gap-3 px-4">
        <Skeleton className="h-9 w-7" />
        <Skeleton className="h-5 w-56" />
      </div>
      <div
        className="mx-auto mt-16 max-w-[816px] bg-sheet p-16 shadow-[var(--shadow-sheet)]"
        aria-label="Loading document"
      >
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="mt-6 h-4 w-full" />
        <Skeleton className="mt-3 h-4 w-11/12" />
        <Skeleton className="mt-3 h-4 w-4/5" />
      </div>
    </div>
  );
}
