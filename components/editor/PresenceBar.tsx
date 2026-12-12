"use client";

import type { Peer } from "@/types";
import { Avatar, colorFor } from "@/components/ui";

/** Who else has this document open right now, and whether they are typing. */
export function PresenceBar({ peers, online }: { peers: Peer[]; online: boolean }) {
  // One face per person, even with several tabs open.
  const people = [...new Map(peers.map((p) => [p.userId, { ...p, editing: peers.some((q) => q.userId === p.userId && q.editing) }])).values()];
  if (!online) return <span role="status" className="text-xs text-danger">Offline. Reconnecting...</span>;
  if (!people.length) return null;
  const typing = people.filter((p) => p.editing).map((p) => p.name.split(" ")[0]);
  return (
    <div role="group" aria-label="People here now" className="flex items-center gap-2">
      <span className="hidden text-xs text-muted lg:inline" aria-live="polite">
        {typing.length ? `${typing.join(", ")} ${typing.length === 1 ? "is" : "are"} editing` : "Also here"}
      </span>
      {people.map((p) => (
        <span key={p.userId} title={`${p.name}${p.editing ? " (editing)" : ""}`} className="rounded-full p-0.5" style={{ boxShadow: `0 0 0 2px ${colorFor(p.userId)}` }}>
          <Avatar name={p.name} seed={p.userId} size="sm" />
          <span className="sr-only">{p.name} is here</span>
        </span>
      ))}
    </div>
  );
}
