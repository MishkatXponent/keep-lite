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

> **Status:** Phase 0 complete — Base Next.js, TypeScript, Tailwind CSS, `shadcn/ui` primitives, and shared type/storage contracts are initialized. Feature implementation follows [`planning.md`](./planning.md).

Run the development server locally:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the app.
