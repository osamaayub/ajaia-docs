// Pure access rules. Kept free of database code so they are easy to unit test.

export type Role = "owner" | "editor" | "commenter" | "viewer";
export type ShareRole = Exclude<Role, "owner">;
export type Action = "view" | "comment" | "edit" | "rename" | "history" | "share" | "delete";

export interface ShareLike {
  userId: string;
  role: ShareRole;
}

/** Returns the role a user has on a document, or null if they have no access. */
export function resolveRole(
  ownerId: string,
  shares: ShareLike[],
  userId: string | null | undefined,
): Role | null {
  if (!userId) return null;
  if (ownerId === userId) return "owner";
  const share = shares.find((s) => s.userId === userId);
  return share ? share.role : null;
}

const PERMISSIONS: Record<Role, Action[]> = {
  owner: ["view", "comment", "edit", "rename", "history", "share", "delete"],
  editor: ["view", "comment", "edit", "rename", "history"],
  commenter: ["view", "comment"],
  viewer: ["view"],
};

export function can(role: Role | null, action: Action): boolean {
  return role !== null && PERMISSIONS[role].includes(action);
}
