"use client";

import { useState, type FormEvent } from "react";
import type { ShareInfo, ShareRole } from "@/types";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { SEED_USERS } from "@/lib/users";
import { Alert, Avatar, Button, Icon, ROLE_LABELS, useToast } from "@/components/ui";

interface Props {
  docId: string;
  docTitle: string;
  ownerId: string;
  ownerName: string;
  shares: ShareInfo[];
  isOwner: boolean;
  onChange: (shares: ShareInfo[]) => void;
  onClose: () => void;
}

const ROLE_OPTIONS: { value: ShareRole; label: string }[] = [
  { value: "editor", label: "Can edit" },
  { value: "commenter", label: "Can comment" },
  { value: "viewer", label: "Can view" },
];

const ROLE_TOASTS: Record<ShareRole, string> = { editor: "can now edit", commenter: "can now comment", viewer: "can now only view" };

const selectClass = "h-8 rounded-md border border-line bg-sheet px-2 text-[13px] focus:border-accent focus:outline-none";

export function SharePanel({ docId, docTitle, ownerId, ownerName, shares, isOwner, onChange, onClose }: Props) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ShareRole>("editor");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestions = SEED_USERS.filter((u) => u.id !== ownerId && !shares.some((s) => s.userId === u.id));

  async function run(action: () => Promise<{ shares: ShareInfo[]; emailed?: boolean }>, success: string) {
    setBusy(true);
    setError(null);
    try {
      const result = await action();
      onChange(result.shares);
      toast(result.emailed ? `${success}. Email sent.` : success);
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function share(e: FormEvent) {
    e.preventDefault();
    const name = SEED_USERS.find((u) => u.email === email.trim().toLowerCase())?.name ?? email;
    if (await run(() => api.post(endpoints.shares(docId), { email, role }), `Shared with ${name}`)) setEmail("");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Link copied. Only people with access can open it.");
    } catch {
      toast("Could not copy the link", "error");
    }
  }

  return (
    <aside aria-label="Sharing" className="flex h-full flex-col bg-sheet">
      <div className="flex items-center justify-between px-6 pb-2 pt-5">
        <h2 className="truncate text-[22px] text-ink">Share &ldquo;{docTitle}&rdquo;</h2>
        <button type="button" onClick={onClose} aria-label="Close sharing" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-black/5 hover:text-ink">
          <Icon name="x" size={18} />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-3">
        {isOwner ? (
          <form onSubmit={share} className="space-y-2">
            <label className="sr-only" htmlFor="share-email">
              Add people
            </label>
            <input
              id="share-email"
              type="email"
              required
              value={email}
              list="share-suggestions"
              placeholder="Add people by email, e.g. bob@ajaia.test"
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 w-full rounded-md border border-ink-soft/40 px-4 text-[15px] placeholder:text-muted focus:border-2 focus:border-accent focus:outline-none"
            />
            <datalist id="share-suggestions">
              {suggestions.map((u) => (
                <option key={u.id} value={u.email}>{u.name}</option>
              ))}
            </datalist>
            <div className="flex gap-2">
              <select value={role} onChange={(e) => setRole(e.target.value as ShareRole)} aria-label="Access level" className={`${selectClass} h-9 flex-1`}>
                {ROLE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <Button type="submit" variant="primary" className="rounded-full px-6" disabled={busy || !email.trim()}>Share</Button>
            </div>
            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestions.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setEmail(u.email)}
                    className="flex items-center gap-1.5 rounded-full border border-line py-0.5 pl-0.5 pr-2.5 text-xs text-ink-soft hover:border-accent hover:text-ink"
                  >
                    <Avatar name={u.name} seed={u.id} size="sm" /> {u.name}
                  </button>
                ))}
              </div>
            )}
          </form>
        ) : (
          <p className="rounded-md bg-desk px-3 py-2 text-sm text-ink-soft">Only {ownerName} can change who has access.</p>
        )}

        <Alert message={error} onClose={() => setError(null)} />

        <section className="space-y-3">
          <h3 className="text-base text-ink">People with access</h3>
          <ul className="space-y-3">
            <li className="flex items-center gap-3">
              <Avatar name={ownerName} seed={ownerId} />
              <span className="min-w-0 flex-1 truncate text-sm">{ownerName}</span>
              <span className="text-xs text-muted">Owner</span>
            </li>
            {shares.map((s) => (
              <li key={s.userId} className="flex items-center gap-3">
                <Avatar name={s.name} seed={s.userId} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{s.name}</span>
                  <span className="block truncate text-xs text-muted">{s.email}</span>
                </span>
                {isOwner ? (
                  <span className="flex items-center gap-1">
                    <select
                      value={s.role}
                      disabled={busy}
                      aria-label={`Access for ${s.name}`}
                      onChange={(e) =>
                        run(
                          () => api.post(endpoints.shares(docId), { email: s.email, role: e.target.value }),
                          `${s.name} ${ROLE_TOASTS[e.target.value as ShareRole]}`,
                        )
                      }
                      className={selectClass}
                    >
                      {ROLE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Remove ${s.name}`}
                      title="Remove access"
                      onClick={() => run(() => api.del(endpoints.share(docId, s.userId)), `Removed ${s.name}`)}
                      className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-danger/10 hover:text-danger"
                    >
                      ×
                    </button>
                  </span>
                ) : (
                  <span className="text-xs text-muted">{ROLE_LABELS[s.role]}</span>
                )}
              </li>
            ))}
          </ul>
          {shares.length === 0 && <p className="text-sm text-muted">Not shared with anyone yet.</p>}
        </section>
      </div>

      <div className="space-y-3 px-6 pb-5 pt-2">
        <div>
          <h3 className="text-base text-ink">General access</h3>
          <div className="mt-2 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-black/5 text-ink-soft"><Icon name="lock" size={18} /></span>
            <span className="text-sm">
              <span className="block font-medium">Restricted</span>
              <span className="block text-xs text-muted">Only people with access can open the link</span>
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between pt-2">
          <Button className="rounded-full border-ink-soft/40 text-accent" onClick={copyLink}>
            <Icon name="link" size={16} /> Copy link
          </Button>
          <Button variant="primary" className="rounded-full px-6" onClick={onClose}>Done</Button>
        </div>
      </div>
    </aside>
  );
}
