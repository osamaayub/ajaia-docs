// Shared types used by both the API and the UI.
import type { Role, ShareRole } from "@/lib/access";

export type { Role, ShareRole };
export type { User } from "@/lib/users";

export interface DocSummary {
  id: string;
  title: string;
  updatedAt: string;
  ownerName: string;
  role: Role;
  shareCount: number;
  preview: string;
  /** First part of the document as sanitized HTML, for page thumbnails. */
  previewHtml: string;
}

export interface DocLists {
  owned: DocSummary[];
  shared: DocSummary[];
}

export interface ShareInfo {
  userId: string;
  name: string;
  email: string;
  role: ShareRole;
}

export interface DocDetail {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  ownerName: string;
  updatedAt: string;
  role: Role;
  shares: ShareInfo[];
}
