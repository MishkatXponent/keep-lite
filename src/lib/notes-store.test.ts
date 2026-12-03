import { test } from "node:test";
import assert from "node:assert/strict";
import { NotesStore } from "./notes-store";
import { parsePersistedState, type NotesRepository } from "./storage";
import type { Label, Note, UserPreferences } from "@/types";

function repository(): NotesRepository {
  const state = parsePersistedState(null);
  return {
    loadState: () => ({ ...state }),
    saveNotes: (notes: Note[]) => { state.notes = notes; },
    saveLabels: (labels: Label[]) => { state.labels = labels; },
    savePreferences: (preferences: UserPreferences) => { state.preferences = preferences; },
  };
}

test("archive is undoable and unpins the note", () => {
  const store = new NotesStore(repository());
  store.hydrate();
  const note = store.addNote({ title: "one", isPinned: true });
  store.archive([note.id]);
  assert.equal(store.getSnapshot().notes[0].isPinned, false);
  assert.equal(store.getSnapshot().notes[0].isArchived, true);
  store.getSnapshot().undoAction?.undo();
  assert.equal(store.getSnapshot().notes[0].isPinned, true);
  assert.equal(store.getSnapshot().notes[0].isArchived, false);
});

test("deleting a label detaches it without deleting the note", () => {
  const store = new NotesStore(repository());
  store.hydrate();
  const label = store.addLabel("Work");
  assert.ok(label);
  assert.equal(store.addLabel("work"), null);
  const note = store.addNote({ title: "one", labelIds: [label.id] });
  store.deleteLabel(label.id);
  assert.deepEqual(store.getSnapshot().notes.find((item) => item.id === note.id)?.labelIds, []);
});
