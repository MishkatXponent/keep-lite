"use client";
import { useEffect, useSyncExternalStore } from "react";
import { notesStore, type NotesStore, type StoreSnapshot } from "@/lib/notes-store";
import { filterNotes, type SearchFilters } from "@/lib/note-operations";
import type { Note } from "@/types";

export interface UseNotesResult {
  notes: Note[];
  visibleNotes: Note[];
  hydrated: boolean;
  undoAction: StoreSnapshot["undoAction"];
  actions: NotesStore;
}
export function useNotes(filters: SearchFilters = {}): UseNotesResult {
  const snapshot = useSyncExternalStore(notesStore.subscribe, notesStore.getSnapshot, notesStore.getServerSnapshot);
  useEffect(() => { notesStore.hydrate(); }, []);
  return { notes: snapshot.notes, visibleNotes: filterNotes(snapshot.notes, snapshot.labels, filters),
    hydrated: snapshot.hydrated, undoAction: snapshot.undoAction, actions: notesStore };
}
