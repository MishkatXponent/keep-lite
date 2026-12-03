import type { ChecklistItem, Note, NoteColor, ActiveView, Label } from "@/types";

export type NoteDraft = Partial<Pick<Note, "title" | "content" | "type" | "checklistItems" | "color" | "labelIds" | "isPinned">>;
export type NotePatch = Partial<Omit<Note, "id" | "createdAt" | "updatedAt">>;
export type SearchFilters = { query?: string; listsOnly?: boolean; labelIds?: string[]; color?: NoteColor; view?: ActiveView };

export function createNote(draft: NoteDraft = {}): Note {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(), title: draft.title ?? "", content: draft.content ?? "",
    type: draft.type ?? "text", checklistItems: draft.checklistItems ?? [],
    color: draft.color ?? "default", labelIds: draft.labelIds ?? [],
    isPinned: draft.isPinned ?? false, isArchived: false, isTrashed: false,
    createdAt: now, updatedAt: now,
  };
}
export function patchNote(note: Note, patch: NotePatch): Note {
  const next = { ...note, ...patch, updatedAt: new Date().toISOString() };
  if (next.isArchived || next.isTrashed) next.isPinned = false;
  return next;
}
export function convertNote(note: Note, type: Note["type"]): Note {
  if (type === note.type) return note;
  if (type === "checklist") {
    const checklistItems = note.content.split(/\r?\n/).map((text, order) => ({ id: crypto.randomUUID(), text: text.trim(), isCompleted: false, order })).filter((item) => item.text);
    return patchNote(note, { type, content: "", checklistItems });
  }
  const content = [...note.checklistItems].sort((a, b) => a.order - b.order).map((item) => item.text).join("\n");
  return patchNote(note, { type, content, checklistItems: [] });
}
export function duplicateNote(note: Note): Note {
  return createNote({ title: note.title, content: note.content, type: note.type, color: note.color,
    labelIds: [...note.labelIds], checklistItems: note.checklistItems.map((item) => ({ ...item, id: crypto.randomUUID() })) });
}
export function uncheckAll(note: Note): Note {
  return patchNote(note, { checklistItems: note.checklistItems.map((item) => ({ ...item, isCompleted: false })) });
}
export function deleteChecked(note: Note): Note {
  return patchNote(note, { checklistItems: note.checklistItems.filter((item) => !item.isCompleted) });
}
export function filterNotes(notes: readonly Note[], labels: readonly Label[], filters: SearchFilters = {}): Note[] {
  const query = filters.query?.trim().toLocaleLowerCase() ?? "";
  return notes.filter((note) => {
    const view = filters.view?.type ?? "notes";
    if (view === "trash") { if (!note.isTrashed) return false; }
    else if (note.isTrashed) return false;
    else if (view === "archive") { if (!note.isArchived) return false; }
    else if (view === "notes" && !query && !note.isPinned && note.isArchived) return false;
    else if (view === "label") {
      if (note.isArchived || !note.labelIds.includes((filters.view as Extract<ActiveView, { type: "label" }>).labelId)) return false;
    }
    if (filters.listsOnly && note.type !== "checklist") return false;
    if (filters.color && note.color !== filters.color) return false;
    if (filters.labelIds?.length && !filters.labelIds.every((id) => note.labelIds.includes(id))) return false;
    if (!query) return true;
    const text = [note.title, note.content, ...note.checklistItems.map((item) => item.text),
      ...labels.filter((label) => note.labelIds.includes(label.id)).map((label) => label.name)].join(" ").toLocaleLowerCase();
    return text.includes(query);
  });
}
export function reorderChecklist(items: ChecklistItem[], from: number, to: number): ChecklistItem[] {
  const result = [...items].sort((a, b) => a.order - b.order);
  if (from < 0 || to < 0 || from >= result.length || to >= result.length) return result;
  const [moved] = result.splice(from, 1);
  result.splice(to, 0, moved);
  return result.map((item, order) => ({ ...item, order }));
}
