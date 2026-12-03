import { test } from "node:test";
import assert from "node:assert/strict";
import { LocalStorageAdapter, parsePersistedState, STORAGE_KEY } from "./storage";
import { createNote } from "./note-operations";

test("invalid and incompatible state returns fresh defaults", () => {
  assert.deepEqual(parsePersistedState("{"), parsePersistedState(null));
  assert.deepEqual(parsePersistedState('{"schemaVersion":99}'), parsePersistedState(null));
});

test("adapter saves parts without losing other state", () => {
  const data = new Map<string, string>();
  const adapter = new LocalStorageAdapter({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, value); },
  });
  adapter.saveNotes([createNote({ title: "hello" })]);
  adapter.savePreferences({ viewMode: "list", theme: "dark", sidebarCollapsed: true });
  assert.equal(adapter.loadState().notes[0].title, "hello");
  assert.equal(adapter.loadState().preferences.viewMode, "list");
  assert.ok(data.has(STORAGE_KEY));
});
