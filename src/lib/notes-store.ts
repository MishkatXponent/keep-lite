import type { Label, Note, UserPreferences } from "@/types";
import { DEFAULT_PERSISTED_STATE, LocalStorageAdapter, type NotesRepository, type PersistedState } from "@/lib/storage";
import { createNote, duplicateNote, patchNote, convertNote, uncheckAll, deleteChecked, type NoteDraft, type NotePatch } from "@/lib/note-operations";

export interface UndoAction { label: string; expiresAt: number; undo: () => void }
export interface StoreSnapshot extends PersistedState { hydrated: boolean; undoAction: UndoAction | null }
const initial: StoreSnapshot = { ...DEFAULT_PERSISTED_STATE, hydrated: false, undoAction: null };

export class NotesStore {
  private snapshot: StoreSnapshot = initial;
  private readonly listeners = new Set<() => void>();
  private undoTimer: ReturnType<typeof setTimeout> | null = null;
  constructor(private readonly repository: NotesRepository = new LocalStorageAdapter()) {}
  getSnapshot = (): StoreSnapshot => this.snapshot;
  getServerSnapshot = (): StoreSnapshot => initial;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private emit(next: StoreSnapshot): void { this.snapshot = next; this.listeners.forEach((listener) => listener()); }
  hydrate(): void {
    if (this.snapshot.hydrated) return;
    this.emit({ ...this.repository.loadState(), hydrated: true, undoAction: null });
  }
  private notes(next: Note[], undoLabel?: string): void {
    const previous = this.snapshot.notes;
    this.repository.saveNotes(next);
    this.emit({ ...this.snapshot, notes: next });
    if (undoLabel) this.offerUndo(undoLabel, () => this.notes(previous));
  }
  private offerUndo(label: string, undo: () => void): void {
    if (this.undoTimer) clearTimeout(this.undoTimer);
    const action: UndoAction = { label, expiresAt: Date.now() + 5000, undo: () => { this.clearUndo(); undo(); } };
    this.emit({ ...this.snapshot, undoAction: action });
    this.undoTimer = setTimeout(() => this.clearUndo(), 5000);
  }
  clearUndo(): void {
    if (this.undoTimer) clearTimeout(this.undoTimer);
    this.undoTimer = null;
    if (this.snapshot.undoAction) this.emit({ ...this.snapshot, undoAction: null });
  }
  addNote(draft: NoteDraft = {}): Note {
    const note = createNote(draft);
    this.notes([note, ...this.snapshot.notes]);
    return note;
  }
  updateNote(id: string, patch: NotePatch): void {
    this.notes(this.snapshot.notes.map((note) => note.id === id && !note.isTrashed ? patchNote(note, patch) : note));
  }
  updateMany(ids: readonly string[], patch: NotePatch, label = "Notes updated"): void {
    const selected = new Set(ids);
    this.notes(this.snapshot.notes.map((note) => selected.has(note.id) && !note.isTrashed ? patchNote(note, patch) : note), label);
  }
  setLabelsMany(ids: readonly string[], labelId: string, attached: boolean): void {
    const selected = new Set(ids);
    this.notes(this.snapshot.notes.map((note) => {
      if (!selected.has(note.id) || note.isTrashed) return note;
      const labelIds = attached ? [...new Set([...note.labelIds, labelId])] : note.labelIds.filter((id) => id !== labelId);
      return patchNote(note, { labelIds });
    }), "Note labels updated");
  }
  archive(ids: readonly string[]): void { this.updateMany(ids, { isArchived: true, isPinned: false }, "Notes archived"); }
  unarchive(ids: readonly string[]): void { this.updateMany(ids, { isArchived: false }, "Notes unarchived"); }
  trash(ids: readonly string[]): void { this.updateMany(ids, { isTrashed: true, isPinned: false, trashedAt: new Date().toISOString() }, "Notes moved to Trash"); }
  restore(id: string): void {
    this.notes(this.snapshot.notes.map((note) => note.id === id && note.isTrashed ? patchNote(note, { isTrashed: false, isArchived: false, trashedAt: undefined }) : note));
  }
  deleteForever(ids: readonly string[]): void {
    const selected = new Set(ids);
    this.notes(this.snapshot.notes.filter((note) => !selected.has(note.id) || !note.isTrashed));
  }
  emptyTrash(): void { this.notes(this.snapshot.notes.filter((note) => !note.isTrashed)); }
  duplicate(id: string): Note | null {
    const source = this.snapshot.notes.find((note) => note.id === id && !note.isTrashed);
    if (!source) return null;
    const copy = duplicateNote(source);
    this.notes([copy, ...this.snapshot.notes]);
    return copy;
  }
  convert(id: string, type: Note["type"]): void {
    this.notes(this.snapshot.notes.map((note) => note.id === id && !note.isTrashed ? convertNote(note, type) : note), "Note converted");
  }
  uncheckAll(id: string): void {
    this.notes(this.snapshot.notes.map((note) => note.id === id && !note.isTrashed ? uncheckAll(note) : note), "Items unchecked");
  }
  deleteChecked(id: string): void {
    this.notes(this.snapshot.notes.map((note) => note.id === id && !note.isTrashed ? deleteChecked(note) : note), "Checked items deleted");
  }
  addLabel(name: string): Label | null {
    const trimmed = name.trim();
    if (!trimmed || this.snapshot.labels.some((item) => item.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase())) return null;
    const label = { id: crypto.randomUUID(), name: trimmed, createdAt: new Date().toISOString() };
    const labels = [...this.snapshot.labels, label];
    this.repository.saveLabels(labels);
    this.emit({ ...this.snapshot, labels });
    return label;
  }
  renameLabel(id: string, name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed || this.snapshot.labels.some((item) => item.id !== id && item.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase())) return false;
    const labels = this.snapshot.labels.map((item) => item.id === id ? { ...item, name: trimmed } : item);
    if (!labels.some((item) => item.id === id)) return false;
    this.repository.saveLabels(labels);
    this.emit({ ...this.snapshot, labels });
    return true;
  }
  deleteLabel(id: string): void {
    const labels = this.snapshot.labels.filter((item) => item.id !== id);
    const notes = this.snapshot.notes.map((note) => note.labelIds.includes(id) ? patchNote(note, { labelIds: note.labelIds.filter((labelId) => labelId !== id) }) : note);
    this.repository.saveNotes(notes);
    this.repository.saveLabels(labels);
    this.emit({ ...this.snapshot, labels, notes });
  }
  setPreferences(patch: Partial<UserPreferences>): void {
    const preferences = { ...this.snapshot.preferences, ...patch };
    this.repository.savePreferences(preferences);
    this.emit({ ...this.snapshot, preferences });
  }
}
export const notesStore = new NotesStore();
