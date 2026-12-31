import { type KeyboardEvent, useEffect, useRef, useState } from "react";

const items = (root: HTMLElement | null) =>
  Array.from(root?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

const focusTrigger = (root: HTMLElement | null) => root?.querySelector<HTMLElement>("[aria-haspopup]")?.focus();

/**
 * Open state and keyboard behavior for a dropdown menu. Spread `rootProps` on the element that
 * wraps both the trigger button and the menu. Opening moves focus to the first item, arrows,
 * Home and End move between items, and Escape closes and gives focus back to the trigger. `close`
 * does the same, for an item that leaves you on the page.
 */
export function useMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    items(rootRef.current)[0]?.focus();

    // pointerdown rather than click, so the menu closes before the press lands
    // on whatever is underneath it.
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    // On the window, so it also works when focus has left the items (a click on plain text does that).
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      focusTrigger(rootRef.current);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  function onKeyDown(event: KeyboardEvent) {
    if (!open) return;
    // Tab leaves the menu, so it shouldn't stay open behind the focus.
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }

    const all = items(rootRef.current);
    const current = all.findIndex((item) => item === document.activeElement);
    const next = {
      ArrowDown: (current + 1) % all.length,
      ArrowUp: (current <= 0 ? all.length : current) - 1,
      Home: 0,
      End: all.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    all[next]?.focus();
  }

  function close() {
    setOpen(false);
    focusTrigger(rootRef.current);
  }

  return { open, setOpen, close, rootProps: { ref: rootRef, onKeyDown } };
}
