"use client";

import "./globals.css";

// Catches errors thrown by the root layout itself, where app/error.tsx cannot reach.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="grid min-h-screen place-items-center bg-sheet px-4 antialiased">
        <div className="max-w-sm text-center">
          <h1 className="text-xl font-semibold text-ink">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted">The app could not load. Try again, and if it keeps happening, refresh the browser.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-white hover:opacity-90"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
