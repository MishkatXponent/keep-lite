"use client";
import { useEffect, useSyncExternalStore } from "react";
import { notesStore, type NotesStore } from "@/lib/notes-store";
import type { UserPreferences } from "@/types";

export function usePreferences(): { preferences: UserPreferences; hydrated: boolean; actions: NotesStore } {
  const snapshot = useSyncExternalStore(notesStore.subscribe, notesStore.getSnapshot, notesStore.getServerSnapshot);
  useEffect(() => { notesStore.hydrate(); }, []);
  return { preferences: snapshot.preferences, hydrated: snapshot.hydrated, actions: notesStore };
}
