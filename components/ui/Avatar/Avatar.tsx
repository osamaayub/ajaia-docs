// Initials avatar with a stable colour per user.
const COLORS = ["#1e8e3e", "#1a73e8", "#a142f4", "#d93025", "#e37400", "#12b5cb"];

/** A stable colour per person, also used for their cursor. */
export function colorFor(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

interface AvatarProps {
  name: string;
  seed?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Avatar({ name, seed, size = "md", className = "" }: AvatarProps) {
  const dims = { sm: "h-6 w-6 text-[10px]", md: "h-8 w-8 text-xs", lg: "h-16 w-16 text-xl" }[size];
  return (
    <span
      title={name}
      aria-hidden="true"
      style={{ backgroundColor: colorFor(seed ?? name) }}
      className={`inline-grid shrink-0 place-items-center rounded-full font-semibold text-white ring-2 ring-sheet ${dims} ${className}`}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ people, max = 4 }: { people: { name: string; id: string }[]; max?: number }) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span className="flex -space-x-2" aria-label={`${people.length} people have access`}>
      {shown.map((p) => (
        <Avatar key={p.id} name={p.name} seed={p.id} size="sm" />
      ))}
      {extra > 0 && (
        <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-line text-[10px] font-semibold text-ink-soft ring-2 ring-sheet">
          +{extra}
        </span>
      )}
    </span>
  );
}
