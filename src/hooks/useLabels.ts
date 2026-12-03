"use client";
import { useEffect, useSyncExternalStore } from "react";
import { notesStore, type NotesStore } from "@/lib/notes-store";
import type { Label } from "@/types";

export function useLabels(): { labels: Label[]; hydrated: boolean; actions: NotesStore } {
  const snapshot = useSyncExternalStore(notesStore.subscribe, notesStore.getSnapshot, notesStore.getServerSnapshot);
  useEffect(() => { notesStore.hydrate(); }, []);
  return { labels: snapshot.labels, hydrated: snapshot.hydrated, actions: notesStore };
}
