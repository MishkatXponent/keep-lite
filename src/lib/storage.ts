import type { Label, Note, NoteColor, UserPreferences } from "@/types";

export const CURRENT_SCHEMA_VERSION = 1;
export const STORAGE_KEY = "keep-lite:state";
export interface PersistedState { schemaVersion: number; notes: Note[]; labels: Label[]; preferences: UserPreferences }
export const DEFAULT_PREFERENCES: UserPreferences = { viewMode: "grid", theme: "system", sidebarCollapsed: false };
export const DEFAULT_PERSISTED_STATE: PersistedState = { schemaVersion: CURRENT_SCHEMA_VERSION, notes: [], labels: [], preferences: DEFAULT_PREFERENCES };
export interface NotesRepository {
  loadState(): PersistedState;
  saveNotes(notes: Note[]): void;
  saveLabels(labels: Label[]): void;
  savePreferences(preferences: UserPreferences): void;
}
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void }

const colors: readonly NoteColor[] = ["default", "coral", "peach", "sand", "mint", "sage", "fog", "storm", "dusk", "blossom", "clay", "chalk"];
const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");
function note(value: unknown): value is Note {
  if (!record(value)) return false;
  return typeof value.id === "string" && typeof value.title === "string" && typeof value.content === "string" &&
    (value.type === "text" || value.type === "checklist") && colors.includes(value.color as NoteColor) &&
    strings(value.labelIds) && typeof value.isPinned === "boolean" && typeof value.isArchived === "boolean" &&
    typeof value.isTrashed === "boolean" && typeof value.createdAt === "string" && typeof value.updatedAt === "string" &&
    (value.trashedAt === undefined || typeof value.trashedAt === "string") &&
    Array.isArray(value.checklistItems) && value.checklistItems.every((item: unknown) =>
      record(item) && typeof item.id === "string" && typeof item.text === "string" &&
      typeof item.isCompleted === "boolean" && Number.isFinite(item.order));
}
function label(value: unknown): value is Label {
  return record(value) && typeof value.id === "string" && typeof value.name === "string" && typeof value.createdAt === "string";
}
function preferences(value: unknown): value is UserPreferences {
  return record(value) && (value.viewMode === "grid" || value.viewMode === "list") &&
    (value.theme === "light" || value.theme === "dark" || value.theme === "system") &&
    typeof value.sidebarCollapsed === "boolean";
}
export function parsePersistedState(raw: string | null): PersistedState {
  const fallback = (): PersistedState => ({ schemaVersion: CURRENT_SCHEMA_VERSION, notes: [], labels: [], preferences: { ...DEFAULT_PREFERENCES } });
  if (!raw) return fallback();
  try {
    const value: unknown = JSON.parse(raw);
    if (!record(value) || value.schemaVersion !== CURRENT_SCHEMA_VERSION ||
      !Array.isArray(value.notes) || !value.notes.every(note) ||
      !Array.isArray(value.labels) || !value.labels.every(label) || !preferences(value.preferences)) return fallback();
    return { schemaVersion: CURRENT_SCHEMA_VERSION, notes: value.notes, labels: value.labels, preferences: value.preferences };
  } catch { return fallback(); }
}
export class LocalStorageAdapter implements NotesRepository {
  private readonly storage: StorageLike | null;
  constructor(storage?: StorageLike | null) {
    if (storage !== undefined) { this.storage = storage; return; }
    try { this.storage = typeof window === "undefined" ? null : window.localStorage; }
    catch { this.storage = null; }
  }
  loadState(): PersistedState {
    try { return parsePersistedState(this.storage?.getItem(STORAGE_KEY) ?? null); }
    catch { return parsePersistedState(null); }
  }
  private savePart(part: Partial<PersistedState>): void {
    if (!this.storage) return;
    try { this.storage.setItem(STORAGE_KEY, JSON.stringify({ ...this.loadState(), ...part, schemaVersion: CURRENT_SCHEMA_VERSION })); }
    catch { /* Blocked or full storage must not crash the app. */ }
  }
  saveNotes(notes: Note[]): void { this.savePart({ notes }); }
  saveLabels(labels: Label[]): void { this.savePart({ labels }); }
  savePreferences(value: UserPreferences): void { this.savePart({ preferences: value }); }
}
