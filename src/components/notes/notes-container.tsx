"use client";

import * as React from "react";
import { Archive, Lightbulb, Search, Tag, Trash2 } from "lucide-react";
import { NoteCard } from "@/components/notes/note-card";
import { cn } from "@/lib/utils";
import type { ActiveView, Label, Note, ViewMode } from "@/types";

export interface NotesContainerProps {
  notes: Note[];
  labels: Label[];
  viewMode: ViewMode;
  activeView: ActiveView;
  searchQuery?: string;
  onSelectNote?: (note: Note) => void;
  onTogglePin: (note: Note) => void;
  onArchive: (noteId: string) => void;
  onUnarchive: (noteId: string) => void;
  onTrash: (noteId: string) => void;
  onRestore: (noteId: string) => void;
  onDeleteForever: (noteId: string) => void;
  onToggleChecklistItem?: (noteId: string, itemId: string) => void;
  onSelectLabel?: (labelId: string) => void;
  onRemoveLabel?: (noteId: string, labelId: string) => void;
}

function getEmptyStateCopy(
  activeView: ActiveView,
  hasSearchQuery: boolean
): {
  icon: React.ReactNode;
  title: string;
  description: string;
} {
  if (hasSearchQuery) {
    return {
      icon: <Search className="size-10 text-muted-foreground/50" />,
      title: "No matching results",
      description: "Try a different keyword or clear your search.",
    };
  }

  switch (activeView.type) {
    case "notes":
      return {
        icon: <Lightbulb className="size-10 text-muted-foreground/50" />,
        title: "Notes you add appear here",
        description: "Use the bar above to capture a note or checklist.",
      };
    case "archive":
      return {
        icon: <Archive className="size-10 text-muted-foreground/50" />,
        title: "Your archived notes appear here",
        description: "Notes you archive are kept safe out of your main view.",
      };
    case "trash":
      return {
        icon: <Trash2 className="size-10 text-muted-foreground/50" />,
        title: "No notes in Trash",
        description: "Deleted notes appear here until restored or removed.",
      };
    case "label":
      return {
        icon: <Tag className="size-10 text-muted-foreground/50" />,
        title: "No notes with this label yet",
        description: "Notes tagged with this label will appear here.",
      };
  }
}

export function NotesContainer({
  notes,
  labels,
  viewMode,
  activeView,
  searchQuery = "",
  onSelectNote,
  onTogglePin,
  onArchive,
  onUnarchive,
  onTrash,
  onRestore,
  onDeleteForever,
  onToggleChecklistItem,
  onSelectLabel,
  onRemoveLabel,
}: NotesContainerProps) {
  const hasSearchQuery = searchQuery.trim().length > 0;

  const { pinnedNotes, otherNotes } = React.useMemo(() => {
    const showPinnedSplit =
      activeView.type === "notes" || activeView.type === "label";
    if (!showPinnedSplit) {
      return { pinnedNotes: [] as Note[], otherNotes: notes };
    }
    const pinned: Note[] = [];
    const others: Note[] = [];
    for (const note of notes) {
      if (note.isPinned) {
        pinned.push(note);
      } else {
        others.push(note);
      }
    }
    return { pinnedNotes: pinned, otherNotes: others };
  }, [activeView.type, notes]);

  if (notes.length === 0) {
    const emptyCopy = getEmptyStateCopy(activeView, hasSearchQuery);
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 px-6 py-16 text-center">
        <div className="mb-3">{emptyCopy.icon}</div>
        <p className="text-base font-medium text-foreground">
          {emptyCopy.title}
        </p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {emptyCopy.description}
        </p>
      </div>
    );
  }

  const renderNoteList = (items: Note[]) => (
    <div
      className={cn(
        viewMode === "grid"
          ? "columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4"
          : "mx-auto flex w-full max-w-[600px] flex-col gap-3"
      )}
    >
      {items.map((note) => (
        <div
          key={note.id}
          className={cn(viewMode === "grid" && "mb-4 break-inside-avoid")}
        >
          <NoteCard
            note={note}
            labels={labels}
            onSelectNote={onSelectNote}
            onTogglePin={onTogglePin}
            onArchive={onArchive}
            onUnarchive={onUnarchive}
            onTrash={onTrash}
            onRestore={onRestore}
            onDeleteForever={onDeleteForever}
            onToggleChecklistItem={onToggleChecklistItem}
            onSelectLabel={onSelectLabel}
            onRemoveLabel={onRemoveLabel}
          />
        </div>
      ))}
    </div>
  );

  if (pinnedNotes.length > 0) {
    return (
      <div className="space-y-8">
        <section aria-label="Pinned notes">
          <h2 className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Pinned
          </h2>
          {renderNoteList(pinnedNotes)}
        </section>

        {otherNotes.length > 0 && (
          <section aria-label="Other notes">
            <h2 className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Others
            </h2>
            {renderNoteList(otherNotes)}
          </section>
        )}
      </div>
    );
  }

  return <section aria-label="Notes">{renderNoteList(otherNotes)}</section>;
}
