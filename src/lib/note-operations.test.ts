import { test } from "node:test";
import assert from "node:assert/strict";
import { convertNote, createNote, duplicateNote, filterNotes, patchNote } from "./note-operations";

test("checklist conversion preserves nonempty line order and joins items back", () => {
  const text = createNote({ content: "first\n\nsecond" });
  const list = convertNote(text, "checklist");
  assert.deepEqual(list.checklistItems.map((item) => item.text), ["first", "second"]);
  assert.equal(convertNote(list, "text").content, "first\nsecond");
});

test("archive clears pin; duplicate has fresh identity and item IDs", () => {
  const original = convertNote(createNote({ content: "task", isPinned: true }), "checklist");
  assert.equal(patchNote(original, { isArchived: true }).isPinned, false);
  const copy = duplicateNote(original);
  assert.notEqual(copy.id, original.id);
  assert.notEqual(copy.checklistItems[0].id, original.checklistItems[0].id);
  assert.equal(copy.isPinned, false);
});

test("search finds checklist text and label names but hides trash", () => {
  const note = createNote({ content: "buy milk" });
  const labeled = { ...note, labelIds: ["a"] };
  const trashed = { ...createNote({ title: "groceries" }), isTrashed: true };
  const labels = [{ id: "a", name: "Groceries", createdAt: "" }];
  assert.deepEqual(filterNotes([labeled, trashed], labels, { query: "groceries" }).map((item) => item.id), [labeled.id]);
});

test("500-note search stays below the 50 ms interaction target", () => {
  const notes = Array.from({ length: 500 }, (_, index) => createNote({ title: `note ${index}`, content: "sample content" }));
  for (let index = 0; index < 5; index++) filterNotes(notes, [], { query: "sample" });
  const start = performance.now();
  const results = filterNotes(notes, [], { query: "sample" });
  const elapsed = performance.now() - start;
  assert.equal(results.length, 500);
  assert.ok(elapsed < 50, `500-note filter took ${elapsed.toFixed(2)} ms`);
});
