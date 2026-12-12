"use client";

import { useRef } from "react";
import { ACCEPTED_FILE_INPUT } from "@/config";
import { Button } from "../Button";

interface Props {
  label: string;
  busy?: boolean;
  disabled?: boolean;
  onFile: (file: File) => void;
  size?: "sm" | "md";
  variant?: "secondary" | "ghost";
}

/** A button that opens a file picker limited to the supported import types. */
export function FileUploadButton({ label, busy, disabled, onFile, size = "md", variant = "secondary" }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button size={size} variant={variant} onClick={() => input.current?.click()} disabled={disabled || busy}>
        {busy ? "Importing..." : label}
      </Button>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED_FILE_INPUT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // allow picking the same file again
          if (file) onFile(file);
        }}
      />
    </>
  );
}
