# Keep Lite

A small-scale, fast, personal note-taking web application inspired by Google Keep, built with **Next.js**, **TypeScript**, **Tailwind CSS**, and **shadcn/ui**.

## Planned Features

- **Quick Note Capture:** Create and edit text notes with optional titles.
- **Checklists:** Toggleable to-do items with conversion between text and checklist notes.
- **Organization:** Pin important notes, color-code cards, and categorize with custom labels.
- **Archive & Trash:** Archive notes for later or soft-delete to Trash with restore and permanent delete.
- **Instant Search & Filtering:** Search across titles, body text, and checklist items, or filter by label.
- **Flexible Views & Themes:** Switch between Grid and List layouts, with Light and Dark mode support.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/) & [Lucide Icons](https://lucide.dev/)

## Project Documentation

- [`SRS.md`](./SRS.md) — Software Requirements Specification (features, data model, and scope)
- [`planning.md`](./planning.md) — Phased implementation plan across 3 developers
- [`AGENTS.md`](./AGENTS.md) — Architecture conventions and contributor/agent guidelines

## Getting Started

> **Status:** Dev 1's data layer is implemented. The page remains a placeholder until the app shell and note UI are integrated. See [`planning.md`](./planning.md) for the remaining team work.

Run the development server locally:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the app.

## Data Layer

Client components can call `useNotes(filters)`, `useLabels()`, and `usePreferences()` from `src/hooks/`. Each returns a shared `actions` store for mutations. `useNotes` also returns `visibleNotes`, `hydrated`, and the current five-second `undoAction`; render its Undo button by calling `undoAction.undo()`. Search fields are defined by `SearchFilters` in `src/lib/note-operations.ts`. Call `useKeyboardShortcuts({ focusSearch, newNote, escape })` from the app shell. All persistence goes through `NotesRepository` in `src/lib/storage.ts`.

Run `npx tsc --noEmit`, `npm run lint`, `npm test`, and `npm run build` before merging. On PowerShell with script execution disabled, use `npx.cmd` and `npm.cmd`.
