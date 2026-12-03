import type { Label, Note, UserPreferences } from "@/types";

export const CURRENT_SCHEMA_VERSION = 1;

export interface PersistedState {
  schemaVersion: number;
  notes: Note[];
  labels: Label[];
  preferences: UserPreferences;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  viewMode: "grid",
  theme: "system",
  sidebarCollapsed: false,
};

export const DEFAULT_PERSISTED_STATE: PersistedState = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  notes: [],
  labels: [],
  preferences: DEFAULT_PREFERENCES,
};

/**
 * Persistence contract for Keep Lite.
 * v1 uses localStorage; future versions can swap in an API/DB adapter.
 */
export interface NotesRepository {
  loadState(): PersistedState;
  saveNotes(notes: Note[]): void;
  saveLabels(labels: Label[]): void;
  savePreferences(preferences: UserPreferences): void;
}
