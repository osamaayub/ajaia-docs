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
  /** Changes when the content is replaced outside co-editing, so open editors reload. */
  epoch: number;
  role: Role;
  shares: ShareInfo[];
}

export type VersionKind = "original" | "auto" | "named" | "restore";

export interface VersionSummary {
  id: number;
  kind: VersionKind;
  label: string | null;
  authorName: string;
  createdAt: string;
}

export interface VersionDetail extends VersionSummary {
  title: string;
  content: string;
}

export interface CommentInfo {
  id: string;
  parentId: string | null;
  authorId: string;
  authorName: string;
  body: string;
  quote: string | null;
  position: number | null;
  resolved: boolean;
  createdAt: string;
}

/** Someone who has the document open. */
export interface Peer {
  clientId: number;
  userId: string;
  name: string;
  editing: boolean;
  /** Their cursor and selection (Yjs awareness), base64. Only editors have one. */
  awareness: string | null;
}

export interface SyncRequest {
  clientId: number;
  epoch: number;
  /** Highest update id this client already has. */
  since: number;
  /** Local changes, as one base64 Yjs update. */
  updates?: string;
  /** Set when these updates create the shared state from the saved HTML; ignored if it exists. */
  seed?: boolean;
  editing?: boolean;
  awareness?: string;
  leaving?: boolean;
}

export interface SyncResponse {
  epoch: number;
  cursor: number;
  updates: string[];
  peers: Peer[];
  title: string;
  role: Role;
  commentsStamp: string;
}
