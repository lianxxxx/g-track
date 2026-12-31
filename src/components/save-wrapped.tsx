"use client";

import { type MouseEvent, useState } from "react";
import { FiDownload } from "react-icons/fi";

import { saveFile } from "@/lib/save-file";

const files = {
  picture: { label: "Save picture", pending: "Making your picture...", query: "", extension: "jpg" },
  pdf: { label: "Save PDF", pending: "Making your PDF...", query: "&format=pdf", extension: "pdf" },
};
type FileKind = keyof typeof files;

/**
 * Saves one year's Wrapped as a picture or a PDF. Drawing it takes a few seconds, so the file is
 * fetched here and the button says it's busy. They stay real links, so "open in new tab" works.
 */
export function SaveWrapped({ year }: { year: number }) {
  const [pending, setPending] = useState<FileKind | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function save(event: MouseEvent, kind: FileKind, href: string, filename: string) {
    // Ctrl, Cmd or Shift click: leave it to the browser.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (pending) return;
    setPending(kind);
    setMessage(null);
    setMessage(await saveFile(href, filename));
    setPending(null);
  }

  function saveLink(kind: FileKind, className: string) {
    const { label, pending: pendingLabel, query, extension } = files[kind];
    const href = `/dashboard/wrapped/image?year=${year}${query}`;
    const filename = `g-track-wrapped-${year}.${extension}`;
    return (
      <a
        href={href}
        download={filename}
        onClick={(event) => save(event, kind, href, filename)}
        aria-disabled={pending !== null}
        className={`inline-flex h-10 items-center gap-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent-primary aria-disabled:cursor-wait aria-disabled:opacity-70 ${className}`}
      >
        {kind === "picture" && <FiDownload className="h-4 w-4" strokeWidth={1.75} aria-hidden />}
        {pending === kind ? pendingLabel : label}
      </a>
    );
  }

  return (
    <>
      {saveLink(
        "picture",
        "rounded-btn bg-accent-primary px-4.5 font-medium text-brand-950 hover:bg-accent-primary-hover focus-visible:outline-offset-2",
      )}
      {saveLink("pdf", "rounded-item border border-glass-border bg-glass px-3.5 text-brand-100 hover:border-brand-600")}
      <p role="status" className="sr-only">
        {pending && files[pending].pending}
      </p>
      {message && (
        <p role="alert" className="w-0 min-w-full text-sm text-state-error">
          {message}
        </p>
      )}
    </>
  );
}
