# Repository Guidelines

## Project Structure & Module Organization

Keep Lite is a Next.js App Router application. `src/app/` contains routes, the root layout, and global styles. `src/types/` defines note and preference models; `src/lib/` holds shared utilities, color tokens, persistence, and colocated tests. Reusable shadcn/ui primitives live in `src/components/ui/`. State hooks live in `src/hooks/`; place navigation in `src/components/layout/` and note interfaces in `src/components/notes/`. Static assets belong in `public/`. Use `SRS.md` for requirements and `planning.md` for phase ownership.

## Build, Test, and Development Commands

- `npm install`: install dependencies from `package-lock.json`.
- `npm run dev`: start the local development server.
- `npx tsc --noEmit`: check TypeScript without emitting files.
- `npm run lint`: run ESLint.
- `npm run build`: verify the production build; `npm run start` serves it.
- `npm test`: run Node's test runner through `tsx`.

On PowerShell systems that block script execution, use `npm.cmd` and `npx.cmd`.

## Coding Style & Naming Conventions

Use TypeScript strict mode, two-space indentation, and the existing double-quote style. Name React components in PascalCase, hooks with a `use` prefix, and utilities in camelCase. Keep domain types in `src/types/` and give exported utilities explicit return types. Prefer Server Components; add `"use client"` only for state, events, or browser APIs. Style with Tailwind classes and `cn()` from `src/lib/utils.ts`; reuse `src/components/ui/` primitives.

## Testing Guidelines

Node's built-in test runner executes colocated `*.test.ts` files through `tsx`; no coverage threshold is set. Prioritize storage recovery, note lifecycle transitions, checklist conversion, and search. Run type checking, lint, build, tests, and manually verify affected SRS acceptance criteria.

## Commit & Pull Request Guidelines

Git history contains only `first commit` and a project initialization commit, so no stable commit format exists. Use short, imperative subjects that state the change. Follow the branch pattern in `planning.md`, such as `feat/p1-dev1-storage-hooks`. Keep pull requests scoped to one phase task; include the purpose, affected SRS requirements, verification commands and results, and screenshots for visible UI changes. Coordinate changes to shared UI primitives before adding them.

## Data & Security

Keep browser persistence behind `NotesRepository` in `src/lib/storage.ts`. Guard `localStorage` reads during server rendering and recover safely from invalid saved JSON. Render user note content as React text, never HTML injection.
