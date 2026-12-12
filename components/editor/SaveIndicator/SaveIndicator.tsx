import type { SaveStatus } from "@/hooks";
import { Icon } from "@/components/ui";

const TEXT: Record<SaveStatus, string> = {
  saved: "Saved",
  dirty: "Editing...",
  saving: "Saving...",
  error: "Not saved",
};

const DOT: Record<SaveStatus, string> = {
  saved: "bg-accent",
  dirty: "bg-highlight",
  saving: "bg-highlight animate-pulse",
  error: "bg-danger",
};

export function SaveIndicator({ status, error, onRetry }: { status: SaveStatus; error: string | null; onRetry: () => void }) {
  return (
    <span className={`flex items-center gap-1.5 text-xs ${status === "error" ? "text-danger" : "text-muted"}`} aria-live="polite">
      {status === "saved" ? (
        <Icon name="cloud" size={15} className="text-accent" />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full ${DOT[status]}`} aria-hidden="true" />
      )}
      {/* On phones only problems are spelled out; the cloud or dot says the rest. */}
      <span className={status === "error" ? "" : "sr-only sm:not-sr-only"}>{TEXT[status]}</span>
      {status === "error" && (
        <>
          {error && <span className="hidden sm:inline">: {error}</span>}
          <button type="button" onClick={onRetry} className="font-medium underline">
            Retry
          </button>
        </>
      )}
    </span>
  );
}
