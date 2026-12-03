# Software Requirements Specification (SRS) — Keep Lite

**Document ID:** `SRS-KEEP-LITE-001`  
**Version:** 2.0  
**Status:** Approved Baseline  
**Last Updated:** 2026-12-03  
**Standard Alignment:** ISO/IEC/IEEE 29148 (adapted for agile web product delivery)  
**Target Stack:** Next.js (App Router), TypeScript (`strict`), Tailwind CSS, shadcn/ui

---

## Document Control

| Version | Date | Author | Summary of Changes |
| :--- | :--- | :--- | :--- |
| 1.0 | 2026-12-03 | Initial Draft | Initial functional outline and conceptual schema |
| 2.0 | 2026-12-03 | Refined Baseline | Adopted IEEE 29148 structure; aligned UX, interactions, and feature parity closely with Google Keep; added acceptance criteria, state machine, measurable NFRs, and MoSCoW priorities |

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, non-functional, interface, and data requirements for **Keep Lite** (`keep-lite`). It serves as the authoritative contract for engineering, UI/UX design, and verification.

### 1.2 Scope
**Keep Lite** is a fast, personal, local-first note-taking web application designed to closely mirror the core ergonomics, visual language, and interaction patterns of **Google Keep**. It enables users to capture thoughts via text notes and interactive checklists, organize them with pins, colors, and labels, and manage note lifecycles via Archive and Trash—all within a responsive Next.js web application.

### 1.3 Definitions, Acronyms, and Abbreviations
- **Active Note:** A note that is neither archived nor trashed (`isArchived = false`, `isTrashed = false`).
- **Archive:** A non-destructive storage state that removes a note from the primary Notes view while keeping it searchable and accessible in the Archive view.
- **Checklist Note:** A note composed of ordered, toggleable items separated into active and collapsible completed groups.
- **Label:** A user-defined tag attached to one or more notes for categorization and filtering.
- **MoSCoW:** Prioritization scheme: **Must** (v1 core), **Should** (v1 expected parity), **Could** (v1.1/polish), **Won't** (explicitly out of scope for v1).
- **Pinned Note:** A note anchored to the top `PINNED` section of the Notes view.
- **Trash:** A soft-delete state where notes are read-only and awaiting restoration or permanent deletion.

### 1.4 References
- [`README.md`](./README.md) — Project overview and setup
- [`AGENTS.md`](./AGENTS.md) — Architecture, coding conventions, and verification workflow

---

## 2. Overall Description

### 2.1 Product Perspective
Keep Lite is a standalone, single-user web application built on **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **shadcn/ui** (Radix UI + Lucide icons).  
In v1, persistence is local-first (`localStorage`) behind a repository/storage abstraction in `src/lib/` so that a future v2 release can introduce cloud sync and authentication without rewriting UI components.

### 2.2 Product Functions (High-Level Summary)
1. **Google Keep–style Quick Capture:** Collapsible `Take a note...` bar with one-click list creation.
2. **Rich Card & Modal Editing:** Inline expansion for new notes; centered modal dialog for editing existing notes with auto-save and `Edited <timestamp>` metadata.
3. **Interactive Checklists:** Inline item creation, completion toggling, collapsible `Completed items` section, item reordering, and text ↔ checklist conversion.
4. **Visual Organization:** Pinning (`PINNED` / `OTHERS`), Google Keep–inspired 12-color palette (light & dark mode adaptive), custom labels, and note duplication.
5. **Bulk Selection:** Multi-select notes to batch-pin, color, label, archive, or trash.
6. **Lifecycle & Undo:** Archive, Trash (read-only until restored), Empty Trash, and non-blocking **Undo** snackbar/toast for destructive or state-changing actions.
7. **Search & Views:** Instant search bar with type/color/label filter chips, collapsible navigation rail (`Notes`, `Labels`, `Archive`, `Trash`), Grid (masonry) vs. List layout toggle, and Light/Dark/System theme.

### 2.3 User Classes and Characteristics
- **Primary User (Personal Note-Taker):** Expects sub-100ms responsiveness, zero-friction capture, keyboard shortcuts, and familiar Google Keep mental models (pinning, color cards, collapsible completed checklist items, and undoable actions).

### 2.4 Operating Environment
- **Client Browsers:** Latest 2 major versions of Chrome, Edge, Firefox, and Safari (desktop and mobile viewports: `320px` to `2560px+`).
- **Runtime:** Node.js LTS (development/build) and modern browser DOM with `localStorage` enabled.

### 2.5 Design and Implementation Constraints
- **CON-1:** Must use Next.js App Router, TypeScript (`strict: true`), Tailwind CSS, and shadcn/ui primitives.
- **CON-2:** Must handle SSR/CSR hydration safely when reading browser storage (no React hydration mismatch errors).
- **CON-3:** All persistence access must be isolated behind a clean interface in `src/lib/`.

### 2.6 Assumptions and Dependencies
- Browser `localStorage` provides ~5 MB of quota, sufficient for thousands of text/checklist notes.
- No external backend or authentication server is required in v1.

---

## 3. System Features & Functional Requirements

Each requirement is assigned a unique ID and **MoSCoW** priority.

### 3.1 Quick Capture & Note Creation
| ID | Priority | Requirement | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-1.1** | Must | **Collapsed Quick-Capture Bar:** Display a `Take a note...` bar at the top of the `Notes` view with a quick `New list` icon button. | Clicking `Take a note...` expands the composer; clicking `New list` opens the composer directly in checklist mode. |
| **FR-1.2** | Must | **Composer Fields & Actions:** Expanded composer provides Title input, Body/Checklist area, Pin toggle, Color picker, Label picker, Checkbox toggle, and `Close` button. | Pressing `Close`, `Escape`, or clicking outside saves the note if non-empty; empty notes (no title, no text, no non-empty items) are silently discarded. |
| **FR-1.3** | Should | **Keyboard Shortcut (`c`):** Pressing `c` when no input/dialog is focused opens and focuses the quick-capture composer. | Pressing `c` focuses the note body/title input immediately. |

### 3.2 Note Editing & Duplication
| ID | Priority | Requirement | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-2.1** | Must | **Modal Note Editor:** Clicking an active or archived note card opens a centered modal dialog containing full note content, labels, color, and action toolbar. | Changes update state and `updatedAt` timestamp; modal displays `Edited <relative or formatted time>`. |
| **FR-2.2** | Must | **Auto-Save on Close:** Closing the editor via `Close`, `Escape`, or backdrop click persists all edits. | If all content is cleared, the user is either notified or the empty note is handled consistently without corrupting state. |
| **FR-2.3** | Should | **Make a Copy (Duplicate):** Users can duplicate any active or archived note from the card/editor `More` menu. | Creates a new note with a new `id`, copied title/content/checklist/color/labels, `isPinned = false`, and fresh timestamps. |

### 3.3 Checklists (Google Keep Parity)
| ID | Priority | Requirement | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-3.1** | Must | **Checklist Mode & Conversion:** Users can toggle `Show checkboxes` / `Hide checkboxes` on a note. | Converting text → checklist splits non-empty lines into checklist items; converting checklist → text joins item text by newlines (preserving order). |
| **FR-3.2** | Must | **Item Ergonomics:** Pressing `Enter` in a checklist item creates a new item below and focuses it; pressing `Backspace` on an empty item deletes it and focuses the previous item. | Keyboard-only list entry works smoothly without mouse interaction. |
| **FR-3.3** | Must | **Collapsible Completed Section:** Checked items move to a `Completed items (N)` collapsible section below active items, rendered with strikethrough and muted text. | Toggling the section header expands/collapses completed items; unchecking an item restores it to the active list. |
| **FR-3.4** | Should | **Checklist Bulk Actions:** `More` menu on checklist notes offers `Uncheck all items` and `Delete checked items`. | Both actions update the note immediately and are undoable. |
| **FR-3.5** | Could | **Item Reordering:** Users can reorder active checklist items via drag handle or keyboard move up/down. | Item `order` values persist across reloads. |

### 3.4 Pinning, Colors, and Labels
| ID | Priority | Requirement | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-4.1** | Must | **Pinning:** Users can pin/unpin notes from the card hover action or modal toolbar. | When ≥1 active note is pinned, the `Notes` view renders a `PINNED` section above `OTHERS`. Archiving a pinned note unpins it (matching Google Keep). |
| **FR-4.2** | Must | **12-Color Palette:** Users can set a note's background color from a Google Keep–inspired palette (`Default`, `Coral`, `Peach`, `Sand`, `Mint`, `Sage`, `Fog`, `Storm`, `Dusk`, `Blossom`, `Clay`, `Chalk`). | Selected color applies to both the card and modal editor, with distinct, accessible contrast in Light and Dark themes. |
| **FR-4.3** | Must | **Label Management:** Users can create, rename, and delete labels via an `Edit labels` dialog accessible from the sidebar. | Renaming a label updates its badge across all notes; deleting a label removes its `labelId` from all notes without deleting the notes. Label names are unique (case-insensitive check). |
| **FR-4.4** | Must | **Label Assignment:** Users can attach/detach labels via the card/editor `More` → `Add label` popover, including inline label creation by typing a non-existing name. | Label chips appear at the bottom of the card; clicking a chip navigates to that label's filtered view; clicking `×` on the chip detaches it. |

### 3.5 Archive, Trash, and Undo
| ID | Priority | Requirement | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-5.1** | Must | **Archive / Unarchive:** Users can archive active notes and unarchive archived notes. | Archived notes leave `Notes` and appear in `Archive`; unarchiving returns them to `Notes`. |
| **FR-5.2** | Must | **Move to Trash (Soft Delete):** Users can delete active or archived notes to `Trash`. | Trashed notes are hidden from `Notes`, `Archive`, `Labels`, and `Search`. |
| **FR-5.3** | Must | **Read-Only Trash & Restore:** Notes in `Trash` cannot be edited; clicking opens a read-only preview with `Restore` and `Delete forever` buttons. | `Restore` returns the note to `Notes` (or previous state) and clears `trashedAt`. |
| **FR-5.4** | Must | **Permanent Delete & Empty Trash:** Users can permanently delete individual trashed notes or click `Empty Trash` (with confirmation dialog). | Permanently deleted notes are removed from storage and cannot be undone. |
| **FR-5.5** | Should | **Undo Snackbar / Toast:** Archiving, trashing, unarchiving, or bulk-modifying notes displays a toast with an `Undo` button for 5 seconds. | Clicking `Undo` reverts the note(s) to their exact prior state. |

### 3.6 Multi-Select & Bulk Actions
| ID | Priority | Requirement | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-6.1** | Should | **Card Selection:** Hovering a card reveals a top-left selection checkmark; clicking it enters multi-select mode. | Clicking additional cards toggles selection; `Escape` or `Clear selection` exits multi-select mode. |
| **FR-6.2** | Should | **Contextual Selection Toolbar:** When ≥1 note is selected, the top app bar transforms into a contextual bar showing `<N> selected` and bulk actions: Pin/Unpin, Change Color, Manage Labels, Archive, Delete. | Bulk actions apply atomically to all selected notes and trigger a single `Undo` toast. |

### 3.7 Search, Filtering, and Views
| ID | Priority | Requirement | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-7.1** | Must | **Instant Search:** Typing in the header search bar filters non-trashed notes by title, body content, checklist item text, and label names. | Results update smoothly (debounced ≤150ms) and highlight or show matching cards; pressing `/` focuses search. |
| **FR-7.2** | Should | **Structured Search Filters:** When the search bar is focused/empty, users can filter by **Types** (`Lists`), **Labels**, and **Colors**. | Selecting a filter chip narrows results immediately and can be combined with keyword search. |
| **FR-7.3** | Must | **Navigation Views:** Left sidebar switches between `Notes`, `<Label Name>` views, `Archive`, and `Trash`. | Active view is highlighted with a pill indicator; mobile uses a slide-over drawer. |
| **FR-7.4** | Must | **Grid vs. List View:** Header toggle switches between responsive multi-column masonry/grid view and single-column centered list view. | Preference persists across reloads. |
| **FR-7.5** | Must | **Theme Toggle:** Users can switch between `Light`, `Dark`, and `System` themes. | Theme persists across reloads without flash of wrong theme. |

---

## 4. External Interface Requirements

### 4.1 User Interface Anatomy (Google Keep Fidelity)
1. **Top App Bar (`64px` height):** Menu toggle, Keep Lite brand, centered Search bar with filter/clear controls, Grid/List toggle, Theme toggle.
2. **Left Navigation Rail:** Collapsible on desktop (`~280px` expanded / `~72px` icon rail), drawer on mobile (`< 768px`).
3. **Main Canvas:** Centered quick-capture bar (`max-width: 600px`), followed by `PINNED` and `OTHERS` card sections (`max-width: 1200px` in Grid view, `600px` in List view).
4. **Note Card:** Rounded corners (`8px`), subtle `1px` border (especially on `Default` color), title, body/checklist preview (capped with graceful truncation for very long notes), label chips, and hover-revealed bottom action bar.

### 4.2 Storage Interface
- Persistence is abstracted via a `NotesRepository` / `StorageAdapter` interface in `src/lib/` supporting `loadState()`, `saveNotes()`, `saveLabels()`, and `savePreferences()`.

---

## 5. Non-Functional Requirements

| ID | Category | Requirement & Measurable Target |
| :--- | :--- | :--- |
| **NFR-1** | **Performance** | Client-side interactions (typing, toggling checklist items, pinning, filtering) must complete in **< 50 ms** for up to **500 notes**. |
| **NFR-2** | **Accessibility** | Conform to **WCAG 2.1 Level AA**: all icon-only buttons require `aria-label` + tooltip, full keyboard navigation for dialogs/popovers/checklists, and sufficient color contrast across all 12 note colors in both Light and Dark modes. |
| **NFR-3** | **Reliability** | Corrupted or incompatible `localStorage` JSON must not crash the app; schema versioning (`schemaVersion`) must safely migrate or fall back to clean defaults. |
| **NFR-4** | **Security & Privacy** | Render all user-entered note content as safe React text/nodes (no `dangerouslySetInnerHTML`) to prevent XSS. All v1 data stays strictly in the user's browser. |
| **NFR-5** | **Maintainability** | Zero `tsc --noEmit` errors (`strict: true`), zero ESLint errors, and clean separation between UI (`src/components/`) and storage (`src/lib/`). |

---

## 6. Data Model & Lifecycle State Machine

### 6.1 Domain Entities (`src/types/`)

```ts
export type NoteColor =
  | 'default'
  | 'coral'
  | 'peach'
  | 'sand'
  | 'mint'
  | 'sage'
  | 'fog'
  | 'storm'
  | 'dusk'
  | 'blossom'
  | 'clay'
  | 'chalk';

export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  order: number;
}

export interface Label {
  id: string;
  name: string;
  createdAt: string; // ISO 8601
}

export interface Note {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'checklist';
  checklistItems: ChecklistItem[];
  color: NoteColor;
  labelIds: string[];
  isPinned: boolean;
  isArchived: boolean;
  isTrashed: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  trashedAt?: string; // ISO 8601
}

export interface UserPreferences {
  viewMode: 'grid' | 'list';
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
}
```

### 6.2 Note Lifecycle State Transitions

```text
  [Create] ──▶ Active (isArchived=false, isTrashed=false)
                 │   ▲
        Archive  │   │ Unarchive
                 ▼   │
               Archived (isArchived=true, isTrashed=false, isPinned=false)
                 │
           Trash │  (also reachable directly from Active)
                 ▼
               Trashed (isTrashed=true, isPinned=false, trashedAt=now)
                 │   ▲
  Delete Forever │   │ Restore (returns to Active)
                 ▼   │
            [Removed]
```

---

## 7. Scope Boundaries (v1 vs. Future v2)

### In Scope (v1)
- All `Must` and `Should` requirements in Section 3 (Notes, Checklists with collapsible completed items, Pinning, 12-color palette, Labels, Archive, Trash, Undo toast, Multi-select bulk actions, Search + filters, Grid/List, Dark/Light mode).

### Out of Scope for v1 (Planned for v2)
- User authentication & multi-device cloud sync (e.g., Supabase/Postgres)
- Real-time collaborative note sharing
- Reminders with browser push notifications
- Image uploads, voice notes, and freehand drawings
- Export/Import (JSON / Markdown backup) — *Could* be added as a lightweight v1.1 enhancement
