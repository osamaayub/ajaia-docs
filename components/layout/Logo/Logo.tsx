import { APP_NAME } from "@/config";

/** Product mark: a folded page with text lines, in two blues. `size` is its height. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size * 0.75} height={size} viewBox="0 0 30 40" aria-hidden="true">
      <defs>
        <linearGradient id="logo-page" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#5b9bf8" />
          <stop offset="1" stopColor="#1a5fd6" />
        </linearGradient>
      </defs>
      <path d="M3 0h17.5L30 9.5V37a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3Z" fill="url(#logo-page)" />
      <path d="M20.5 0v6.5a3 3 0 0 0 3 3H30Z" fill="#aecbfa" />
      <path d="M7.5 19h15M7.5 24.5h15M7.5 30h9.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ withName = true }: { withName?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      {withName && <span className="hidden text-[1.375rem] leading-none text-ink-soft sm:inline">{APP_NAME}</span>}
    </span>
  );
}
