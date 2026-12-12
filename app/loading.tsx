import { Skeleton } from "@/components/ui";

/** Instant fallback shown while a route's server components load. */
export default function Loading() {
  return (
    <main className="min-h-screen bg-sheet" aria-busy="true" aria-label="Loading">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-8 w-36" />
        <Skeleton className="mx-auto h-10 w-full max-w-md rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>
      <div className="mx-auto max-w-[1100px] space-y-5 px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-9 w-64 rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="aspect-[4/3] w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
