# Project Planning — Keep Lite (`keep-lite`)

This plan divides the implementation of **Keep Lite** (per [`SRS.md`](./SRS.md) v2.0 and [`AGENTS.md`](./AGENTS.md)) across **3 developers** in **5 phases**, structured to minimize merge conflicts through clear directory/module ownership.

---

## Team Ownership & Module Boundaries

| Developer | Primary Focus | Owned Directories / Modules |
| :--- | :--- | :--- |
| **Dev 1** | **Core Data, State & Shortcuts** | `src/types/`, `src/lib/`, `src/hooks/` (storage adapter, state mutations, undo stack, search/filter logic, keyboard shortcuts) |
| **Dev 2** | **App Shell, Navigation & Discovery** | `src/app/layout.tsx`, `src/components/layout/` (header, search + filter chips, collapsible sidebar/drawer, theme toggle, edit labels modal, multi-select bulk bar) |
| **Dev 3** | **Notes, Checklists & Modals** | `src/components/notes/` (quick-capture bar, masonry/list layout, note cards, modal editor, checklist editor, color/label popovers, trash preview) |

> **Shared UI Primitives (`src/components/ui/`):** Managed via `shadcn/ui` CLI; any developer adding a new primitive announces it in Phase 0/1 to avoid duplicate installs.

---

## Phase 0: Bootstrap & Shared Contracts
**Goal:** Establish a running Next.js + TypeScript + Tailwind + shadcn/ui baseline and lock down shared TypeScript interfaces so all 3 devs can work in parallel.

- **Dev 1:**
  - Initialize Next.js (App Router, TypeScript `strict: true`, Tailwind CSS) and configure `shadcn/ui`.
  - Create `src/types/` (`Note`, `ChecklistItem`, `Label`, `NoteColor`, `UserPreferences`) matching `SRS.md` Section 6.1.
  - Define the `NotesRepository` / `StorageAdapter` interface in `src/lib/` and the 12-color palette tokens in `src/lib/colors.ts`.
- **Dev 2:**
  - Set up `next-themes` (or theme provider) for `Light`, `Dark`, and `System` modes in `src/app/layout.tsx`.
  - Install initial `shadcn/ui` primitives needed for the shell (`button`, `input`, `dialog`, `dropdown-menu`, `popover`, `tooltip`, `badge`, `checkbox`, `toast`/`sonner`).
- **Dev 3:**
  - Create mock/seed data fixtures (sample text notes, checklist notes, pinned/archived/trashed notes) for parallel UI development before persistence is wired.
  - Define component prop contracts for `NoteCard`, `QuickCapture`, and `NoteEditorModal`.

**Phase 0 Exit Criteria:** `npm run dev`, `npx tsc --noEmit`, and `npm run lint` pass on the clean scaffold; `src/types/` is merged to `main`.

---

## Phase 1: Core Persistence, App Shell & Basic Notes
**Goal:** Deliver an end-to-end working vertical slice where users can create, view, pin, and persist notes in a Google Keep–style layout.

- **Dev 1 (State & Storage):**
  - Implement `LocalStorageAdapter` with `schemaVersion`, SSR-safe hydration, and corrupted-JSON fallback.
  - Build `useNotes`, `useLabels`, and `usePreferences` hooks (create, update, pin/unpin, archive, trash, restore, delete forever).
- **Dev 2 (App Shell):**
  - Build Top App Bar (`64px` height) with menu toggle, Keep Lite branding, Grid/List toggle, and Theme toggle.
  - Build Collapsible Left Navigation Rail (`Notes`, dynamic `Labels`, `Archive`, `Trash`) with pill active states and mobile slide-over drawer.
- **Dev 3 (Capture & Cards):**
  - Build `QuickCapture` (`Take a note...` collapsed bar → expanded composer with Title, Body, Pin, and `Close`; auto-discard empty notes).
  - Build `NotesContainer` with `PINNED` and `OTHERS` sections, switching between responsive Masonry/Grid and centered List layouts.
  - Build `NoteCard` displaying title, body/checklist preview, label chips, and hover-revealed action bar.

**Phase 1 Exit Criteria:** Users can capture text notes, pin/unpin them, switch Grid/List & Light/Dark, navigate views, and reload without losing data.

---

## Phase 2: Checklists, Rich Editing, Search & Bulk Actions
**Goal:** Achieve core Google Keep feature parity (`Must` and `Should` requirements).

- **Dev 1 (Mutations & Undo):**
  - Implement Undo snackbar/toast state (5-second window) for Archive, Trash, Unarchive, and Bulk actions.
  - Add `Make a copy` (duplicate), text ↔ checklist conversion (`Show/Hide checkboxes`), `Uncheck all items`, `Delete checked items`, and bulk-action mutations.
  - Implement debounced search & structured filter query logic (by keyword, type `Lists`, `labelIds`, and `color`).
- **Dev 2 (Search, Labels & Multi-Select):**
  - Build `SearchBar` with instant search, clear button, and focus-revealed filter chips (**Types**, **Labels**, **Colors**).
  - Build `EditLabelsModal` (create, rename, delete labels with case-insensitive uniqueness validation).
  - Build Contextual Selection Toolbar in the header (`<N> selected` + bulk Pin, Color, Label, Archive, Delete).
- **Dev 3 (Editor, Checklists & Popovers):**
  - Build `NoteEditorModal` with auto-save on close/Escape/backdrop click and `Edited <timestamp>` display.
  - Build `ChecklistEditor` with `Enter` (new item), `Backspace` on empty (delete & focus previous), and collapsible `Completed items (N)` section.
  - Build `ColorPicker` popover (12-color palette) and `LabelPicker` popover (toggle existing labels + inline create).
  - Add card top-left selection checkmark for entering multi-select mode.

**Phase 2 Exit Criteria:** Full checklist ergonomics, modal editing, 12-color palette, labels, search filters, multi-select, and undo toasts work end-to-end.

---

## Phase 3: Lifecycle Polish, Accessibility & Keyboard Shortcuts
**Goal:** Harden edge cases, Trash behavior, keyboard ergonomics, and WCAG 2.1 AA compliance.

- **Dev 1 (Shortcuts & Performance):**
  - Implement global keyboard shortcuts (`/` to focus search, `c` to open quick-capture, `Escape` to close modals/clear selection) without hijacking active inputs.
  - Verify `< 50 ms` interaction responsiveness with a 500-note benchmark dataset.
  - Add unit tests for `LocalStorageAdapter`, checklist conversion, and search/filter utilities.
- **Dev 2 (A11y & Responsive Polish):**
  - Audit all icon-only buttons for `aria-label` + tooltips and verify keyboard focus order across sidebar, search filters, and dialogs.
  - Verify WCAG 2.1 AA text/icon contrast across all 12 note colors in both Light and Dark themes.
  - Polish mobile (`320px–768px`) header, search bar, and drawer interactions.
- **Dev 3 (Trash & UX Polish):**
  - Implement read-only `Trash` card/modal state with `Restore` and `Delete forever` actions, plus `Empty Trash` confirmation dialog.
  - Add helpful empty states for `Notes`, `Archive`, `Trash`, `Labels`, and `No matching results`.
  - *(Could / Stretch)* Add drag-handle or keyboard move up/down reordering for active checklist items.

**Phase 3 Exit Criteria:** All `FR-1` through `FR-7` and `NFR-1` through `NFR-5` requirements in `SRS.md` are verified.

---

## Phase 4: Integration, Verification & Documentation
**Goal:** Final QA pass and repository hygiene.

- **All Devs:**
  - Run full verification suite: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and unit tests.
  - Execute manual acceptance walkthrough against every item in `SRS.md` Section 3 (Notes, Checklists, Pinning, Colors, Labels, Archive, Trash, Undo, Multi-Select, Search, Views, Theme).
  - Update [`AGENTS.md`](./AGENTS.md) and [`README.md`](./README.md) with actual scripts, directory layout, and setup instructions.

---

## Suggested Branch & PR Workflow

- **Branch naming:** `feat/p<phase>-<dev>-<topic>` (e.g., `feat/p1-dev1-storage-hooks`, `feat/p2-dev3-checklist-editor`).
- **PR rule:** Keep PRs scoped to a single phase task; merge `Phase 0` types/contracts before branching `Phase 1` feature work.
