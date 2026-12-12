import { APP_NAME } from "@/config";

/** Product mark: a blue folded page with text lines. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0b57d0" />
      <path d="M10 7h8.5l5.5 5.5V24a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" fill="#fff" />
      <path d="M18.5 7v5.5H24" fill="#c2e7ff" />
      <path d="M12 16h8M12 19.5h8M12 23h5" stroke="#0b57d0" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ withName = true }: { withName?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {withName && <span className="hidden text-[20px] tracking-tight text-ink-soft sm:inline">{APP_NAME}</span>}
    </span>
  );
}
