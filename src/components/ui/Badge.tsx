import type { Role } from "@/types";

const STYLES: Record<Role, string> = {
  owner: "bg-blue-50 text-blue-700",
  editor: "bg-green-50 text-green-700",
  viewer: "bg-gray-100 text-gray-700",
};

const LABELS: Record<Role, string> = { owner: "Owner", editor: "Can edit", viewer: "Can view" };

export function RoleBadge({ role }: { role: Role }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[role]}`}>{LABELS[role]}</span>;
}
