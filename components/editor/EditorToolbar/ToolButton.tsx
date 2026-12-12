import type { ReactNode } from "react";

interface Props {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function ToolButton({ label, active, disabled, onClick, children }: Props) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the editor selection
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded text-sm transition-colors disabled:opacity-40 ${
        active ? "bg-accent-soft text-accent-strong" : "text-ink-soft hover:bg-black/5"
      }`}
    >
      {children}
    </button>
  );
}
