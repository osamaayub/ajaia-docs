import type { Role } from "@/types";

const STYLES: Record<Role, string> = {
  owner: "bg-ink text-white",
  editor: "bg-accent-soft text-accent-strong",
  commenter: "bg-highlight text-[#001d35]",
  viewer: "bg-desk text-ink-soft",
};

export const ROLE_LABELS: Record<Role, string> = { owner: "Owner", editor: "Can edit", commenter: "Can comment", viewer: "Can view" };

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className={`inline-flex h-5 items-center rounded px-1.5 text-[11px] font-semibold ${STYLES[role]}`}>
      {ROLE_LABELS[role]}
    </span>
  );
}
