import type { ReactNode } from "react";
import { PageThumbnail } from "@/components/ui";

interface Props {
  name: string;
  variant?: string;
  /** Page shown in the tile: a template's HTML, or an icon for "Blank document". */
  html?: string;
  icon?: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
  onClick: () => void;
  /** "lg" for the gallery's category rows, which show bigger pages. */
  size?: "md" | "lg";
}

/** A page-shaped tile with a name under it, used on the home strip and in the template gallery. */
// Page sizes as on a word processor's home screen: 133 × 172 in the start row, 166 × 215 in the gallery's categories.
const SIZES = {
  md: { box: "w-28 sm:w-[8.3125rem]", page: "h-36 w-28 sm:h-[10.75rem] sm:w-[8.3125rem]" },
  lg: { box: "w-36 sm:w-[10.375rem]", page: "h-46 w-36 sm:h-[13.4375rem] sm:w-[10.375rem]" },
};

export function TemplateTile({ name, variant, html, icon, ariaLabel, disabled, onClick, size = "md" }: Props) {
  const s = SIZES[size];
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={ariaLabel} className={`group flex shrink-0 flex-col text-left disabled:opacity-60 ${s.box}`}>
      <span className={`grid place-items-center overflow-hidden rounded-xs border border-line bg-sheet transition-colors group-hover:border-2 group-hover:border-accent group-focus-visible:border-2 group-focus-visible:border-accent ${s.page}`}>
        {html !== undefined ? <PageThumbnail html={html} /> : icon}
      </span>
      <span className="mt-2 truncate pl-1 text-sm font-medium text-ink">{name}</span>
      {variant && <span className="truncate pl-1 text-sm text-ink-soft">{variant}</span>}
    </button>
  );
}

/** The large "+" for a blank document, in four colours. */
export const BlankPageIcon = () => (
  <svg width="56" height="56" viewBox="0 0 36 36" aria-hidden="true">
    <path d="M16 16V5h4v11Z" fill="#7c4dff" />
    <path d="M20 16h11v4H20Z" fill="#00a39b" />
    <path d="M20 20v11h-4V20Z" fill="#ff7043" />
    <path d="M16 20H5v-4h11Z" fill="#1a73e8" />
    <path d="M16 16h4v4h-4Z" fill="#1a5fd6" />
  </svg>
);
