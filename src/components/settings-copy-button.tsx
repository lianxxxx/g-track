"use client";

import { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";

type Props = { text: string; label?: string; disabled?: boolean };

/** Copies `text` to the clipboard and says so for a couple of seconds. */
export function SettingsCopyButton({ text, label = "Copy", disabled = false }: Props) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
      setTimeout(() => setResult(null), 2000);
    } catch {
      // Clipboard can be blocked (insecure origin, permissions). The text is still selectable.
      setResult("failed");
    }
  }

  const Icon = result === "copied" ? FiCheck : FiCopy;

  return (
    <button
      type="button"
      onClick={copy}
      disabled={disabled}
      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-item border border-glass-border bg-glass px-3.5 text-sm text-brand-100 transition-colors hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-accent-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-glass-border"
    >
      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      <span aria-live="polite">{result === "copied" ? "Copied" : result === "failed" ? "Select and copy it" : label}</span>
    </button>
  );
}
