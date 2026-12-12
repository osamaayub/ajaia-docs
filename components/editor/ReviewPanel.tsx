"use client";

import { useState, type FormEvent } from "react";
import type { CommentInfo, User } from "@/types";
import type { Suggestion } from "@/lib/suggestions";
import { formatUpdated } from "@/lib/format";
import { Avatar, Button, Icon } from "@/components/ui";

export interface Draft {
  quote: string;
  position: number;
}

interface Props {
  user: User;
  comments: CommentInfo[];
  suggestions: Suggestion[];
  draft: Draft | null;
  activeId: string | null;
  canComment: boolean;
  canResolveSuggestions: boolean;
  isOwner: boolean;
  onAdd: (body: string, parentId?: string) => Promise<boolean>;
  onResolve: (id: string, resolved: boolean) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  onCancelDraft: () => void;
  onSuggestion: (id: string | null, accept: boolean) => void;
  /** Start a comment on the selected text. */
  onStart: () => void;
  onClose: () => void;
  /** Where the panel starts on wider screens, below the header (and the toolbar, for editors). On phones it is a bottom sheet. */
  topClass: string;
}

// 16px text on phones, so iOS does not zoom in when the field is focused.
const fieldClass = "w-full resize-none rounded-lg border border-line bg-sheet px-3 py-2 text-base focus:border-accent focus:outline-none sm:text-sm";

function Composer({ label, submit, autoFocus, onSubmit, onCancel }: { label: string; submit: string; autoFocus?: boolean; onSubmit: (body: string) => Promise<boolean>; onCancel?: () => void }) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  async function send(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    if (await onSubmit(body)) setBody("");
    setBusy(false);
  }
  return (
    <form onSubmit={send} className="space-y-2">
      <textarea aria-label={label} placeholder={label} rows={2} maxLength={2000} autoFocus={autoFocus} value={body} onChange={(e) => setBody(e.target.value)} className={fieldClass} />
      <div className="flex justify-end gap-2">
        {onCancel && <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>}
        <Button size="sm" variant="primary" type="submit" disabled={busy || !body.trim()}>{submit}</Button>
      </div>
    </form>
  );
}

function Message({ comment, canDelete, onDelete }: { comment: CommentInfo; canDelete: boolean; onDelete: () => void }) {
  return (
    <div className="flex gap-2">
      <Avatar name={comment.authorName} seed={comment.authorId} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-13 font-medium">{comment.authorName}</span>
          <span className="shrink-0 text-xs text-muted">{formatUpdated(comment.createdAt)}</span>
          {canDelete && (
            <button type="button" onClick={onDelete} aria-label="Delete comment" title="Delete comment" className="ml-auto grid h-6 w-6 shrink-0 place-items-center rounded text-muted hover:bg-danger/10 hover:text-danger">
              <Icon name="trash" size={14} />
            </button>
          )}
        </div>
        <p className="whitespace-pre-wrap break-words text-sm text-ink">{comment.body}</p>
      </div>
    </div>
  );
}

/** Pending suggestions and comment threads, beside the page. */
export function ReviewPanel(p: Props) {
  const [showResolved, setShowResolved] = useState(false);
  const threads = p.comments.filter((c) => !c.parentId && (showResolved || !c.resolved));
  const resolvedCount = p.comments.filter((c) => !c.parentId && c.resolved).length;
  const canDelete = (c: CommentInfo) => p.canComment && (c.authorId === p.user.id || p.isOwner);

  return (
    <aside
      aria-label="Comments and suggestions"
      className={`fixed z-30 flex flex-col max-sm:bottom-sheet max-sm:h-[75dvh] max-sm:border-t max-sm:border-line sm:bottom-0 sm:right-0 sm:w-85 sm:border-l sm:border-line sm:bg-desk sm:shadow-lg ${p.topClass} print:hidden`}
    >
      <span aria-hidden="true" className="mx-auto mt-2 h-1 w-10 rounded-full bg-ink/20 sm:hidden" />
      <div className="flex items-center justify-between px-4 py-2">
        <h2 className="text-base">Comments and suggestions</h2>
        <button type="button" onClick={p.onClose} aria-label="Close comments" className="icon-btn h-10 w-10 sm:h-8 sm:w-8">
          <Icon name="x" size={18} />
        </button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-3 pb-6">
        {p.canComment && !p.draft && (
          <Button size="sm" onMouseDown={(e) => e.preventDefault()} onClick={p.onStart}>
            <Icon name="plus" size={14} /> Comment on selected text
          </Button>
        )}

        {p.draft && (
          <div className="space-y-2 rounded-xl border border-accent bg-sheet p-3">
            <blockquote className="line-clamp-3 border-l-4 border-highlight pl-2 text-xs text-muted">{p.draft.quote}</blockquote>
            <Composer label="Add a comment" submit="Comment" autoFocus onSubmit={(body) => p.onAdd(body)} onCancel={p.onCancelDraft} />
          </div>
        )}

        {p.suggestions.length > 0 && (
          <section aria-label="Suggestions" className="space-y-2">
            {p.canResolveSuggestions && p.suggestions.length > 1 && (
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => p.onSuggestion(null, false)}>Reject all</Button>
                <Button size="sm" onClick={() => p.onSuggestion(null, true)}>Accept all</Button>
              </div>
            )}
            {p.suggestions.map((s) => (
              <div key={s.id} data-testid="suggestion" className="space-y-2 rounded-xl border border-line bg-sheet p-3">
                <p className="text-13 font-medium">{s.authorName} suggested</p>
                <p className="break-words text-sm">
                  {s.deleted && <del className="suggestion-delete">{s.deleted}</del>} {s.inserted && <ins className="suggestion-insert">{s.inserted}</ins>}
                </p>
                {p.canResolveSuggestions && (
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="ghost" onClick={() => p.onSuggestion(s.id, false)}>Reject</Button>
                    <Button size="sm" variant="primary" onClick={() => p.onSuggestion(s.id, true)}>Accept</Button>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {threads.map((c) => (
          <article
            key={c.id}
            data-testid="comment-thread"
            onClick={() => p.onSelect(c.id)}
            className={`space-y-3 rounded-xl border bg-sheet p-3 ${p.activeId === c.id ? "border-accent" : "border-line"} ${c.resolved ? "opacity-70" : ""}`}
          >
            {c.quote && <blockquote className="line-clamp-2 border-l-4 border-highlight pl-2 text-xs text-muted">{c.quote}</blockquote>}
            <Message comment={c} canDelete={canDelete(c)} onDelete={() => p.onDelete(c.id)} />
            {p.comments.filter((r) => r.parentId === c.id).map((r) => (
              <div key={r.id} className="pl-4">
                <Message comment={r} canDelete={canDelete(r)} onDelete={() => p.onDelete(r.id)} />
              </div>
            ))}
            {p.canComment && (
              <>
                {p.activeId === c.id && !c.resolved && <Composer label="Reply" submit="Reply" onSubmit={(body) => p.onAdd(body, c.id)} />}
                <div className="flex justify-end">
                  <Button size="sm" variant="ghost" onClick={() => p.onResolve(c.id, !c.resolved)}>{c.resolved ? "Reopen" : "Resolve"}</Button>
                </div>
              </>
            )}
          </article>
        ))}

        {!threads.length && !p.suggestions.length && !p.draft && (
          <p className="px-1 text-sm text-muted">
            {p.canComment ? "Select some text, then add a comment (Ctrl+Alt+M)." : "No comments yet."}
          </p>
        )}
        {resolvedCount > 0 && (
          <button type="button" onClick={() => setShowResolved((v) => !v)} className="text-xs text-accent hover:underline">
            {showResolved ? "Hide" : "Show"} resolved ({resolvedCount})
          </button>
        )}
      </div>
    </aside>
  );
}
