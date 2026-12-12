import type { SaveStatus } from "@/hooks";

const TEXT: Record<SaveStatus, string> = {
  saved: "All changes saved",
  dirty: "Unsaved changes",
  saving: "Saving...",
  error: "Save failed",
};

export function SaveIndicator({ status, error, onRetry }: { status: SaveStatus; error: string | null; onRetry: () => void }) {
  return (
    <span className={`text-xs ${status === "error" ? "text-red-600" : "text-gray-500"}`} aria-live="polite">
      {TEXT[status]}
      {status === "error" && (
        <>
          {error ? `: ${error} ` : " "}
          <button type="button" onClick={onRetry} className="underline">
            Retry
          </button>
        </>
      )}
    </span>
  );
}
