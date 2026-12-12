// Co-editing over plain HTTP. Each round trip pushes local Yjs changes, pulls everyone else's and
// shares cursor positions. No websocket server is needed, so it runs on serverless hosting.
import * as Y from "yjs";
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate, removeAwarenessStates } from "y-protocols/awareness";
import { SYNC_ALONE_MS, SYNC_PEERS_MS } from "@/config";
import type { Role, SyncRequest, SyncResponse } from "@/types";

export type Send = (request: SyncRequest) => Promise<SyncResponse>;

export interface SyncStatus {
  peers: SyncResponse["peers"];
  title: string | null;
  commentsStamp: string | null;
  online: boolean;
}

const PUSH_DELAY_MS = 150;

export const toBase64 = (bytes: Uint8Array) => {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
};
export const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

export class SyncProvider {
  readonly doc = new Y.Doc();
  readonly awareness = new Awareness(this.doc);
  /** Highest server update this copy includes. */
  cursor = 0;
  /** Set by the editor while the person is making changes. */
  editing = false;
  status: SyncStatus = { peers: [], title: null, commentsStamp: null, online: true };

  /** The document was restored, or this person's access changed: open it again. */
  onReset: () => void = () => {};
  /** The document was deleted or unshared. */
  onGone: () => void = () => {};

  private pending: Uint8Array[] = [];
  private running: Promise<void> | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private soon = false;
  private stopped = false;
  private role: Role | null = null;
  private listeners = new Set<() => void>();

  constructor(
    public readonly epoch: number,
    private readonly canEdit: boolean,
    private readonly send: Send,
  ) {
    this.doc.on("update", (update: Uint8Array, origin: unknown) => {
      if (origin === this || !this.canEdit) return;
      this.pending.push(update);
      this.poke();
    });
    this.awareness.on("update", (_: unknown, origin: unknown) => {
      if (origin === "local") this.poke();
    });
  }

  /** True once the shared document exists on the server. */
  get hasSharedState() {
    return this.cursor > 0;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  private emit(status: Partial<SyncStatus>) {
    const next = { ...this.status, ...status };
    // Only a real change re-renders the page.
    if (JSON.stringify(next) === JSON.stringify(this.status)) return;
    this.status = next;
    this.listeners.forEach((l) => l());
  }

  /**
   * Loads the shared state. If there is none yet, an editor creates it from the saved content.
   * The server keeps only the first such seed, so two people opening at once cannot duplicate text.
   */
  async connect(seed?: () => Uint8Array): Promise<void> {
    await this.exchange({});
    if (!this.hasSharedState && this.canEdit && seed && !this.stopped) {
      await this.exchange({ updates: toBase64(seed()), seed: true });
    }
  }

  start() {
    this.stopped = false;
    this.schedule(SYNC_PEERS_MS);
  }

  /** Resolves once every local change made so far is stored on the server. */
  async flush(): Promise<void> {
    if (this.running) await this.running.catch(() => {});
    while (this.pending.length && !this.stopped) await this.sync();
  }

  destroy() {
    if (this.stopped) return;
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    // A last message with anything unsent; if it is lost, presence expires by itself.
    void this.send({ ...this.request(), updates: this.takePending(), leaving: true }).catch(() => {});
    this.awareness.destroy();
  }

  private request(): SyncRequest {
    const local = this.awareness.getLocalState();
    return {
      clientId: this.doc.clientID,
      epoch: this.epoch,
      since: this.cursor,
      editing: this.editing,
      awareness: this.canEdit && local ? toBase64(encodeAwarenessUpdate(this.awareness, [this.doc.clientID])) : undefined,
    };
  }

  private takePending() {
    if (!this.pending.length) return undefined;
    const merged = toBase64(Y.mergeUpdates(this.pending));
    this.pending = [];
    return merged;
  }

  private async exchange(extra: Partial<SyncRequest>) {
    const response = await this.send({ ...this.request(), ...extra });
    this.receive(response);
  }

  private receive(response: SyncResponse) {
    if (this.stopped) return;
    if (response.epoch !== this.epoch || (this.role && response.role !== this.role)) {
      this.stopped = true;
      this.onReset();
      return;
    }
    this.role = response.role;
    for (const update of response.updates) Y.applyUpdate(this.doc, fromBase64(update), this);
    this.cursor = Math.max(this.cursor, response.cursor);

    const present = new Set(response.peers.map((p) => p.clientId));
    const gone = [...this.awareness.getStates().keys()].filter((id) => id !== this.doc.clientID && !present.has(id));
    if (gone.length) removeAwarenessStates(this.awareness, gone, this);
    for (const peer of response.peers) {
      if (peer.awareness) applyAwarenessUpdate(this.awareness, fromBase64(peer.awareness), this);
    }
    this.emit({ peers: response.peers, title: response.title, commentsStamp: response.commentsStamp, online: true });
  }

  /** One round trip. Also used by flush and the timer. */
  sync(): Promise<void> {
    if (this.running) return this.running;
    const sent = this.pending;
    const updates = this.takePending();
    this.running = this.exchange({ updates })
      .catch((e: { status?: number }) => {
        if (updates) this.pending.unshift(...sent); // try again
        if (e.status === 404) {
          this.stopped = true;
          this.onGone();
        } else if (e.status === 403) {
          this.stopped = true;
          this.onReset();
        } else {
          this.emit({ online: false });
        }
        throw e;
      })
      .finally(() => {
        this.running = null;
      });
    return this.running;
  }

  private schedule(delay: number) {
    if (this.stopped) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      this.soon = false;
      await this.sync().catch(() => {});
      const idle = this.status.peers.length ? SYNC_PEERS_MS : SYNC_ALONE_MS;
      this.schedule(!this.status.online ? SYNC_ALONE_MS : this.pending.length ? PUSH_DELAY_MS : idle);
    }, delay);
  }

  /** Something local changed: do not wait for the next regular check. */
  private poke() {
    if (this.stopped || this.soon || !this.timer) return;
    this.soon = true;
    this.schedule(PUSH_DELAY_MS);
  }
}
