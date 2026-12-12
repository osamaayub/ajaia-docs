"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { SEED_USERS } from "@/lib/users";
import { Alert, Avatar } from "@/components/ui";
import { LogoMark } from "@/components/layout";
import { APP_NAME } from "@/config";

/** Google's sign-in mark, used as their branding guidelines describe for "Sign in with Google" buttons. */
const GoogleMark = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

interface Props {
  googleEnabled: boolean;
  demoEnabled: boolean;
  /** Email domains allowed to sign in with Google; empty means any. */
  domains: string[];
  callbackUrl: string;
  error: string | null;
}

export function LoginForm({ googleEnabled, demoEnabled, domains, callbackUrl, error }: Props) {
  const [pending, setPending] = useState<string | null>(null);

  const go = (id: string, run: () => Promise<unknown>) => {
    setPending(id);
    run().catch(() => setPending(null));
  };

  return (
    <main className="grid min-h-screen place-items-center bg-desk px-4 py-10">
      <div className="w-full max-w-[448px] rounded-3xl bg-sheet px-8 py-10 shadow-[var(--shadow-sheet)] sm:px-10">
        <LogoMark size={40} />
        <h1 className="mt-5 text-[28px] leading-tight text-ink">Sign in</h1>
        <p className="mt-2 text-[15px] text-ink-soft">to continue to {APP_NAME}</p>

        {error && <div className="mt-5"><Alert message={error} /></div>}

        {googleEnabled && (
          <>
            <button
              type="button"
              disabled={pending !== null}
              onClick={() => go("google", () => signIn("google", { redirectTo: callbackUrl }))}
              className="mt-7 flex h-11 w-full items-center justify-center gap-3 rounded-full border border-[#747775] bg-white px-4 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f8fafd] disabled:opacity-60"
            >
              <GoogleMark />
              {pending === "google" ? "Redirecting to Google..." : "Sign in with Google"}
            </button>
          </>
        )}

        {googleEnabled && domains.length > 0 && (
          <p className="mt-2 text-center text-xs text-muted">Only {domains.map((d) => `@${d}`).join(", ")} accounts</p>
        )}

        {!googleEnabled && !demoEnabled && (
          <p className="mt-6 text-sm text-danger">Sign-in is not set up: configure Google or enable demo accounts.</p>
        )}

        {demoEnabled && (
          <>
            {googleEnabled ? (
              <div className="my-6 flex items-center gap-3 text-xs text-muted">
                <span className="h-px flex-1 bg-line" />
                or use a demo account
                <span className="h-px flex-1 bg-line" />
              </div>
            ) : (
              <p className="mt-6 text-sm font-medium text-ink">Choose a demo account</p>
            )}
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line">
            {SEED_USERS.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  disabled={pending !== null}
                  onClick={() => go(u.id, () => signIn("demo", { userId: u.id, redirectTo: callbackUrl }))}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#f8fafd] disabled:opacity-60"
                >
                  <Avatar name={u.name} seed={u.id} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{u.name}</span>
                    <span className="block text-xs text-muted">{u.email}</span>
                  </span>
                  <span className="text-xs text-muted">{pending === u.id ? "Signing in..." : "Demo"}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Demo accounts need no password and let you test sharing between people. Open a private window to sign in as a second person.
          </p>
          </>
        )}
      </div>
    </main>
  );
}
