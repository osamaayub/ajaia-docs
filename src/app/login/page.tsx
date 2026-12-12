"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SEED_USERS } from "@/lib/users";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { Alert, Avatar } from "@/components/ui";
import { Logo } from "@/components/layout";

export default function LoginPage() {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signIn(userId: string) {
    setPending(userId);
    setError(null);
    try {
      await api.post(endpoints.session, { userId });
      router.push("/");
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
      setPending(null);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="rounded-xl bg-sheet p-7 shadow-[var(--shadow-sheet)]">
          <h1 className="text-xl font-semibold tracking-tight">Choose an account</h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            This demo uses three sample accounts, no password needed. To test sharing, open a private window and sign in as a second person.
          </p>
          <ul className="mt-6 space-y-2">
            {SEED_USERS.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => signIn(u.id)}
                  disabled={pending !== null}
                  className="flex w-full items-center gap-3 rounded-lg border border-line px-3.5 py-3 text-left transition hover:border-accent hover:bg-accent-soft/40 disabled:opacity-60"
                >
                  <Avatar name={u.name} seed={u.id} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{u.name}</span>
                    <span className="block text-xs text-muted">{u.email}</span>
                  </span>
                  <span className="text-sm font-medium text-accent">{pending === u.id ? "Signing in..." : "Sign in"}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4"><Alert message={error} /></div>
        </div>
      </div>
    </main>
  );
}
