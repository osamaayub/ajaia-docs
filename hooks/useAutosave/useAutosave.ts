"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "@/lib/api-client";
import { AUTOSAVE_DELAY_MS } from "@/config";

export type SaveStatus = "saved" | "dirty" | "saving" | "error";

/**
 * Debounced autosave. Only one save runs at a time, and the latest value always wins.
 * Failed saves keep the pending value so the user can retry without losing work.
 */
export function useAutosave<T>(save: (value: T) => Promise<unknown>, delayMs = AUTOSAVE_DELAY_MS) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<{ value: T } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef(false);
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const flush = useCallback(async (): Promise<void> => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (inFlight.current || !pending.current) return;

    const { value } = pending.current;
    pending.current = null;
    inFlight.current = true;
    setStatus("saving");
    try {
      await saveRef.current(value);
      setError(null);
    } catch (e) {
      pending.current ??= { value };
      inFlight.current = false;
      setError(errorMessage(e));
      setStatus("error");
      return;
    }
    inFlight.current = false;
    if (pending.current) return flush(); // edits arrived while saving
    setStatus("saved");
  }, []);

  const schedule = useCallback(
    (value: T) => {
      pending.current = { value };
      setStatus("dirty");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, delayMs);
    },
    [flush, delayMs],
  );

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (pending.current || inFlight.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  return { status, error, schedule, flush };
}
