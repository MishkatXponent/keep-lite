# AGENTS.md

Guidelines for AI coding agents and contributors working on **Keep Lite** (`keep-lite`).

## Project Overview

Keep Lite is a small-scale, fast, personal note-taking web application inspired by Google Keep. Refer to [`SRS.md`](./SRS.md) for requirements and [`planning.md`](./planning.md) for the 3-developer phased roadmap.

## Tech Stack

- **Framework:** Next.js `16.5.0` (App Router, React `19.3.1`)
- **Language:** TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **UI Components:** shadcn/ui (`src/components/ui/` — `button`, `input`, `dialog`, `dropdown-menu`, `popover`, `tooltip`, `badge`, `checkbox`, `sonner`) + `lucide-react` icons
- **Package Manager:** `npm` (`package-lock.json`)

## Directory Structure

```text
src/
├── app/                # Next.js App Router pages, root layout (TooltipProvider + Toaster), globals.css
├── components/
│   ├── ui/             # shadcn/ui primitives (do not hand-roll what shadcn provides)
│   ├── notes/          # Note card, note editor, checklist, color picker, grid/list views
│   └── layout/         # Header, search bar, sidebar navigation, theme toggle
├── hooks/              # Custom React hooks (e.g., useNotes, useLabels, usePreferences)
├── lib/                # Utilities (utils.ts, colors.ts, storage.ts NotesRepository contract)
└── types/              # Shared TypeScript interfaces and types (Note, ChecklistItem, Label, NoteColor, UserPreferences)
```

## Coding Conventions

### TypeScript
- Keep `strict` mode enabled. Avoid `any`; use `unknown` and narrow types where needed.
- Define domain models (`Note`, `ChecklistItem`, `Label`, `NoteColor`, `UserPreferences`, `ActiveView`) in `src/types/` matching [`SRS.md`](./SRS.md) Section 6.1.
- Keep `NoteColor` aligned with the 12-color Google Keep–inspired palette (`default`, `coral`, `peach`, `sand`, `mint`, `sage`, `fog`, `storm`, `dusk`, `blossom`, `clay`, `chalk`) defined in `src/lib/colors.ts`.
- Prefer explicit return types on exported utility functions and hooks.

### Next.js & React
- Note: Next.js 16 has breaking changes from older versions; check `node_modules/next/dist/docs/` if unsure about Next 16 APIs.
- Keep components Server Components by default; add `'use client'` only where browser APIs, event handlers, or React state/hooks are required.
- Keep components small, single-purpose, and composable.

### Styling & shadcn/ui
- Use Tailwind CSS utility classes and the `cn()` helper from `src/lib/utils.ts` for conditional classes.
- Use `shadcn/ui` components in `src/components/ui/` for dialogs, buttons, inputs, dropdowns, popovers, tooltips, checkboxes, badges, and `sonner` toast notifications.
- Support Light, Dark, and System themes cleanly, especially for the 12 note background colors in `src/lib/colors.ts` (WCAG AA contrast).
- Ensure interactive elements have accessible labels (`aria-label`, keyboard navigation, focus states) and support global shortcuts (`/` for search, `c` for new note, `Escape` to close modals/clear selection) without hijacking active inputs.
- Render all user-entered note content as safe React text/nodes (never `dangerouslySetInnerHTML`).

### Data & Persistence
- Abstract persistence behind the `NotesRepository` interface in `src/lib/storage.ts` (backed by `localStorage` with `schemaVersion` in v1) so UI components do not couple directly to browser storage APIs and can later migrate to a database/API.
- Handle SSR hydration safely when reading from `localStorage` (avoid hydration mismatches) and handle corrupted/empty JSON gracefully.

## Verification & Workflow

Before considering a task complete:
1. Check requirements against [`SRS.md`](./SRS.md).
2. Run TypeScript type-checking (`npx tsc --noEmit`) and linting (`npm run lint`) (on Windows PowerShell with script execution disabled, use `npx.cmd` / `npm.cmd`).
3. Run the production build (`npm run build`) or relevant tests to verify no regressions.
4. Keep diffs focused—do not refactor unrelated files or add unrequested dependencies.
5. **Keep `AGENTS.md` up to date:** Whenever you introduce new directories, conventions, dependencies, scripts, or architectural patterns, update `AGENTS.md` in the same task so it always reflects the current state of the repository.
