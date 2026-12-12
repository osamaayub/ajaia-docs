"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SEED_USERS } from "@/lib/users";
import { APP_NAME } from "@/config";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { Alert } from "@/components/ui";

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
    <main className="grid min-h-screen place-items-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">{APP_NAME}</h1>
        <p className="mt-1 text-sm text-gray-600">
          Demo sign-in. Pick a seeded account. Open a second browser or a private window as another user to test sharing.
        </p>
        <div className="mt-5 space-y-2">
          {SEED_USERS.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => signIn(u.id)}
              disabled={pending !== null}
              className="flex w-full items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-left hover:border-blue-400 hover:bg-blue-50 disabled:opacity-60"
            >
              <span>
                <span className="block font-medium">{u.name}</span>
                <span className="block text-xs text-gray-500">{u.email}</span>
              </span>
              <span className="text-sm text-blue-600">{pending === u.id ? "Signing in..." : "Continue"}</span>
            </button>
          ))}
        </div>
        <div className="mt-4">
          <Alert message={error} />
        </div>
      </div>
    </main>
  );
}
