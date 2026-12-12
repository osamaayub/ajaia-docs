"use client";

import { useState, type FormEvent } from "react";
import type { ShareInfo, ShareRole } from "@/types";
import { api, errorMessage } from "@/lib/api-client";
import { SEED_USERS } from "@/lib/users";
import { Alert, Button } from "@/components/ui";

interface Props {
  docId: string;
  ownerId: string;
  ownerName: string;
  shares: ShareInfo[];
  isOwner: boolean;
  onChange: (shares: ShareInfo[]) => void;
}

export function SharePanel({ docId, ownerId, ownerName, shares, isOwner, onChange }: Props) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ShareRole>("editor");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestions = SEED_USERS.filter((u) => u.id !== ownerId && !shares.some((s) => s.userId === u.id));

  async function run(action: () => Promise<{ shares: ShareInfo[] }>) {
    setBusy(true);
    setError(null);
    try {
      onChange((await action()).shares);
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const okay = await run(() => api.post(`/api/documents/${docId}/shares`, { email, role }));
    if (okay) setEmail("");
  }

  return (
    <aside className="space-y-4 rounded-lg border border-gray-200 bg-white p-4" aria-label="Sharing">
      <h2 className="font-semibold">Sharing</h2>

      <ul className="space-y-2 text-sm">
        <li className="flex justify-between">
          <span>{ownerName}</span>
          <span className="text-gray-500">Owner</span>
        </li>
        {shares.map((s) => (
          <li key={s.userId} className="flex items-center justify-between gap-2">
            <span className="min-w-0">
              <span className="block truncate">{s.name}</span>
              <span className="block truncate text-xs text-gray-500">{s.email}</span>
            </span>
            {isOwner ? (
              <span className="flex items-center gap-1">
                <select
                  value={s.role}
                  disabled={busy}
                  aria-label={`Access for ${s.name}`}
                  onChange={(e) =>
                    run(() => api.post(`/api/documents/${docId}/shares`, { email: s.email, role: e.target.value }))
                  }
                  className="rounded border border-gray-300 px-1 py-0.5 text-xs"
                >
                  <option value="editor">Can edit</option>
                  <option value="viewer">Can view</option>
                </select>
                <Button
                  variant="danger"
                  className="px-2 py-0.5 text-xs"
                  disabled={busy}
                  aria-label={`Remove ${s.name}`}
                  onClick={() => run(() => api.del(`/api/documents/${docId}/shares?userId=${encodeURIComponent(s.userId)}`))}
                >
                  Remove
                </Button>
              </span>
            ) : (
              <span className="text-xs text-gray-500">{s.role === "editor" ? "Can edit" : "Can view"}</span>
            )}
          </li>
        ))}
      </ul>

      {isOwner ? (
        <form onSubmit={onSubmit} className="space-y-2 border-t border-gray-100 pt-3">
          <label className="block text-xs font-medium text-gray-600" htmlFor="share-email">
            Share with (email)
          </label>
          <input
            id="share-email"
            type="email"
            required
            value={email}
            list="share-suggestions"
            placeholder="bob@ajaia.test"
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
          <datalist id="share-suggestions">
            {suggestions.map((u) => (
              <option key={u.id} value={u.email}>
                {u.name}
              </option>
            ))}
          </datalist>
          <div className="flex gap-2">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as ShareRole)}
              aria-label="Access level"
              className="flex-1 rounded border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="editor">Can edit</option>
              <option value="viewer">Can view</option>
            </select>
            <Button type="submit" variant="primary" disabled={busy || !email}>
              Share
            </Button>
          </div>
          {suggestions.length > 0 && (
            <p className="text-xs text-gray-500">Demo users: {suggestions.map((u) => u.email).join(", ")}</p>
          )}
        </form>
      ) : (
        <p className="border-t border-gray-100 pt-3 text-xs text-gray-500">Only the owner can change sharing.</p>
      )}

      <Alert message={error} onClose={() => setError(null)} />
    </aside>
  );
}
