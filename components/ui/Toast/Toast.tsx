"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type Tone = "success" | "error" | "info";
interface ToastItem {
  id: number;
  message: string;
  tone: Tone;
}

const ToastContext = createContext<((message: string, tone?: Tone) => void) | null>(null);

const TONES: Record<Tone, string> = {
  success: "border-accent/30",
  error: "border-danger/40",
  info: "border-line",
};
const DOTS: Record<Tone, string> = { success: "bg-accent", error: "bg-danger", info: "bg-muted" };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, tone: Tone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 6000 : 3000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 flex w-[min(92vw,23.75rem)] -translate-x-1/2 flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={`animate-toast-in pointer-events-auto flex items-center gap-2.5 rounded-lg border bg-ink px-4 py-2.5 text-sm text-white shadow-lg ${TONES[t.tone]}`}
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${DOTS[t.tone]}`} />
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Returns a function that shows a short message at the bottom of the screen. */
export function useToast() {
  const show = useContext(ToastContext);
  return useMemo(() => show ?? (() => {}), [show]);
}
