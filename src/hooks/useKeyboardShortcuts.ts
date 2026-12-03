"use client";
import { useEffect } from "react";

export interface ShortcutHandlers { focusSearch?: () => void; newNote?: () => void; escape?: () => void }
function editing(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || !!target.closest('[contenteditable="true"]'));
}
export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  const { focusSearch, newNote, escape } = handlers;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      if (event.key === "Escape") { escape?.(); return; }
      if (editing(event.target) || document.querySelector('[role="dialog"][data-state="open"]')) return;
      if (event.key === "/" && focusSearch) { event.preventDefault(); focusSearch(); }
      if (event.key.toLowerCase() === "c" && newNote) { event.preventDefault(); newNote(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [focusSearch, newNote, escape]);
}
