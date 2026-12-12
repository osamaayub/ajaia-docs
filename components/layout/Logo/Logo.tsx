import { APP_NAME } from "@/config";

/** A folded sheet with a highlighter stroke. */
export function Logo({ withName = true }: { withName?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true">
        <path d="M2 1h12l7 7v16a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1Z" fill="#fff" stroke="#18212d" strokeWidth="1.5" />
        <path d="M14 1v7h7" fill="none" stroke="#18212d" strokeWidth="1.5" />
        <rect x="4.5" y="12" width="11" height="3.5" rx="1" fill="#ffe46b" />
        <rect x="4.5" y="18" width="12" height="1.5" rx=".75" fill="#18212d" />
      </svg>
      {withName && <span className="hidden text-[15px] font-semibold tracking-tight text-ink sm:inline">{APP_NAME}</span>}
    </span>
  );
}
