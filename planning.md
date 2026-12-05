# Project Planning — Keep Lite (`keep-lite`)

This plan covers the **remaining unfinished work** for **Keep Lite** (per [`SRS.md`](./SRS.md) v2.0), structured so **3 developers work in parallel on completely independent modules** with **zero cross-dev dependencies** and **no overlapping file edits**.

---

## Completed Baseline (Already Merged in `dev`)

- **Phase 0 (Bootstrap & Contracts):** Next.js `16.5.0`, TypeScript (`strict: true`), Tailwind CSS v4, `shadcn/ui` primitives (`src/components/ui/`), domain types (`src/types/`), 12-color palette (`src/lib/colors.ts`), and `NotesRepository` contract (`src/lib/storage.ts`).
- **Phase 1 (Core, Shell & Basic Notes):**
  - `src/lib/` & `src/hooks/`: `LocalStorageAdapter`, `NotesStore` (with `undoAction`, bulk mutations, duplicate, checklist conversion), `note-operations`, unit tests (`8/8` passing), `useNotes`, `useLabels`, `usePreferences`, `useDebouncedSearch`, `useKeyboardShortcuts`.
  - `src/components/layout/`: `ThemeProvider`, `Header`, `Sidebar`, `ViewToggle`, `ThemeToggle`, `AppShell`.
  - `src/components/notes/`: `QuickCapture`, `NotesContainer`, `NoteCard`.

---

## Independent Module Ownership (Remaining Work)

Each developer works exclusively in their assigned directories and builds self-contained, exported components against existing `src/types/`, `src/lib/`, and `src/hooks/` contracts—**no dev waits on another dev**.

| Developer | Owned Directories (Exclusive) | Unfinished Scope |
| :--- | :--- | :--- |
| **Dev 1** | `src/components/search/`<br>`src/components/feedback/` | `SearchBar` (debounced search + Types/Labels/Colors filter chips + `/` shortcut), `UndoToast` (`sonner` + 5s `Undo`), `TrashBanner` (`Empty Trash` + confirmation dialog) |
| **Dev 2** | `src/components/layout/`<br>*(excludes `app-shell.tsx` until Integration)* | `EditLabelsModal` (create/rename/delete), `SelectionToolbar` (contextual bulk Pin/Color/Label/Archive/Delete), `Sidebar` (`Edit labels` trigger), `Header` mobile search & WCAG 2.1 AA / responsive polish |
| **Dev 3** | `src/components/notes/` | `ColorPicker` (12-color popover), `LabelPicker` (popover + inline create), `ChecklistEditor` (`Enter`/`Backspace` + collapsible `Completed items`), `NoteEditorModal` (auto-save, `Edited <time>`, `More` menu, read-only Trash preview), `NoteCard` & `QuickCapture` enhancements |

> **Rule for Zero Merge Conflicts:**
> - Do **not** edit another developer's directory or `src/components/layout/app-shell.tsx` during parallel feature branches.
> - Use existing `src/hooks/` (`useNotes`, `useLabels`, `usePreferences`, `useDebouncedSearch`, `useKeyboardShortcuts`) and `src/components/ui/` primitives directly.

---

## Parallel Workstreams (No Cross-Dev Dependencies)

### Dev 1 — Search, Undo Feedback & Trash Banner
**Branch:** `feat/search-undo-trash`  
**Owned Paths:** `src/components/search/`, `src/components/feedback/`

1. **`SearchBar` (`src/components/search/search-bar.tsx`):**
   - Props: `filters: SearchFilters`, `labels: Label[]`, `onFiltersChange: (next: SearchFilters) => void`.
   - Instant debounced keyword input (`useDebouncedSearch`), clear (`×`) button, and focus-revealed structured filter panel:
     - **Types:** `Lists` toggle (`listsOnly`)
     - **Labels:** clickable label filter chips (`labelIds`)
     - **Colors:** 12-color swatch filter (`color`)
   - Supports `/` global shortcut (`useKeyboardShortcuts`) to focus the search input without hijacking active inputs.
2. **`UndoToast` (`src/components/feedback/undo-toast.tsx`):**
   - Self-contained client component that reads `undoAction` from `useNotes()` and triggers a 5-second `sonner` toast with an **Undo** action button (`undoAction.undo()`).
3. **`TrashBanner` (`src/components/feedback/trash-banner.tsx`):**
   - Displays Trash notice and **Empty Trash** button with a `Dialog` confirmation (`notesStore.emptyTrash()`), disabled when Trash is empty.

**Dev 1 Exit Criteria:** Exported components compile cleanly (`npx tsc --noEmit`, `npm run lint`) and unit tests (`npm test`) pass.

---

### Dev 2 — Label Management, Bulk Toolbar & Shell Polish
**Branch:** `feat/labels-bulk-polish`  
**Owned Paths:** `src/components/layout/` (`edit-labels-modal.tsx`, `selection-toolbar.tsx`, `sidebar.tsx`, `header.tsx`)

1. **`EditLabelsModal` (`src/components/layout/edit-labels-modal.tsx`):**
   - Props: `open: boolean`, `onOpenChange: (open: boolean) => void`.
   - Reads `labels` and `actions` from `useLabels()`; supports creating, renaming, and deleting labels with case-insensitive uniqueness validation and inline error feedback.
2. **`SelectionToolbar` (`src/components/layout/selection-toolbar.tsx`):**
   - Props: `selectedIds: string[]`, `onClearSelection: () => void`.
   - Replaces/overlays the top header when `selectedIds.length > 0`, showing `<N> selected`, `Clear selection` (`Escape`), and bulk actions calling `notesStore` directly:
     - Bulk Pin/Unpin (`updateMany`)
     - Bulk Color change (12-color popover using `NOTE_COLORS` + `updateMany`)
     - Bulk Label toggle (`setLabelsMany`)
     - Bulk Archive (`archive`) & Bulk Delete (`trash`)
3. **`Sidebar` & `Header` Polish (`sidebar.tsx`, `header.tsx`):**
   - Add `Edit labels` button to `Sidebar` (accepting `onEditLabels?: () => void`).
   - Add mobile (`< 640px`) search trigger/input support in `Header` and optional `searchSlot` prop so `SearchBar` drops in cleanly during integration.
   - Audit all icon-only buttons for `aria-label` + `Tooltip` and verify responsive layout (`320px–768px`) and WCAG 2.1 AA contrast across Light/Dark modes.

**Dev 2 Exit Criteria:** Exported components compile cleanly (`npx tsc --noEmit`, `npm run lint`) with full keyboard/screen-reader accessibility.

---

### Dev 3 — Rich Note Editor, Checklists & Card Popovers
**Branch:** `feat/editor-checklists-popovers`  
**Owned Paths:** `src/components/notes/`

1. **`ColorPicker` (`src/components/notes/color-picker.tsx`):**
   - Reusable 12-color popover (`NOTE_COLORS`) with active checkmark and `aria-label` per swatch.
2. **`LabelPicker` (`src/components/notes/label-picker.tsx`):**
   - Reusable popover to attach/detach labels on a note, plus inline search/create new label (`useLabels().actions.addLabel`).
3. **`ChecklistEditor` (`src/components/notes/checklist-editor.tsx`):**
   - Interactive list editor: `Enter` creates next item and focuses it; `Backspace` on empty item deletes it and focuses previous item.
   - Collapsible `Completed items (N)` section with strikethrough styling; unchecking moves item back to active list.
   - *(Could / Stretch)* Drag-handle or keyboard move up/down reordering for active items.
4. **`NoteEditorModal` (`src/components/notes/note-editor-modal.tsx`):**
   - Props: `note: Note | null`, `open: boolean`, `onOpenChange: (open: boolean) => void`.
   - Active/Archived notes: Title + Body or `ChecklistEditor`, `Edited <formatted time>`, Pin, `ColorPicker`, `LabelPicker`, `More` menu (`Make a copy`, `Show/Hide checkboxes`, `Uncheck all items`, `Delete checked items`, `Delete note`), and auto-save on `Close` / `Escape` / backdrop click.
   - Trashed notes: Read-only preview with **Restore** and **Delete forever** actions.
5. **`NoteCard` & `QuickCapture` Enhancements (`note-card.tsx`, `quick-capture.tsx`):**
   - Add `ColorPicker`, `LabelPicker`, and `More` menu (`Make a copy`, `Show/Hide checkboxes`) to `NoteCard` and `QuickCapture`.
   - Add top-left hover selection checkmark on `NoteCard` (`selected?: boolean`, `onToggleSelect?: (noteId: string) => void`) for multi-select.
   - Support `c` keyboard shortcut (`useKeyboardShortcuts`) to open & focus `QuickCapture`.

**Dev 3 Exit Criteria:** Exported components compile cleanly (`npx tsc --noEmit`, `npm run lint`) and support all `SRS.md` note/checklist/modal interactions.

---

## Final Integration & QA (After Parallel Branches Merge)

Once all 3 feature branches are merged into `dev`, perform a single short integration pass on `src/components/layout/app-shell.tsx` (1 person):

1. Mount `SearchBar` in `Header` (`searchSlot`), `SelectionToolbar` when `selectedIds.length > 0`, `EditLabelsModal`, `NoteEditorModal`, `UndoToast`, and `TrashBanner`.
2. Wire `selectedIds` state + `Escape` shortcut to clear selection, and connect `SearchFilters` to `useNotes(filters)`.
3. Run full verification suite:
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npm test`
   - `npm run build`
4. Verify all `FR-1` through `FR-7` and `NFR-1` through `NFR-5` acceptance criteria in [`SRS.md`](./SRS.md), and update [`README.md`](./README.md) / [`AGENTS.md`](./AGENTS.md) if needed.
