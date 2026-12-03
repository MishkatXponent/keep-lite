"use client";

import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  CheckSquare,
  Pin,
  RotateCcw,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getNoteColorToken } from "@/lib/colors";
import { cn } from "@/lib/utils";
import type { Label, Note } from "@/types";

const MAX_VISIBLE_CHECKLIST_ITEMS = 8;

export interface NoteCardProps {
  note: Note;
  labels: Label[];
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

export function NoteCard({
  note,
  labels,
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
}: NoteCardProps) {
  const colorToken = getNoteColorToken(note.color);
  const noteLabels = React.useMemo(
    () => labels.filter((label) => note.labelIds.includes(label.id)),
    [labels, note.labelIds]
  );

  const sortedChecklist = React.useMemo(
    () => [...note.checklistItems].sort((a, b) => a.order - b.order),
    [note.checklistItems]
  );
  const activeChecklistItems = React.useMemo(
    () => sortedChecklist.filter((item) => !item.isCompleted),
    [sortedChecklist]
  );
  const completedChecklistCount =
    sortedChecklist.length - activeChecklistItems.length;
  const visibleChecklistItems = activeChecklistItems.slice(
    0,
    MAX_VISIBLE_CHECKLIST_ITEMS
  );
  const hiddenActiveCount =
    activeChecklistItems.length - visibleChecklistItems.length;

  const hasContent =
    note.title.trim().length > 0 ||
    (note.type === "text" && note.content.trim().length > 0) ||
    (note.type === "checklist" && sortedChecklist.length > 0);

  const handleCardClick = () => {
    onSelectNote?.(note);
  };

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelectNote?.(note);
    }
  };

  const pinLabel = note.isPinned ? "Unpin note" : "Pin note";

  return (
    <article
      tabIndex={onSelectNote ? 0 : undefined}
      onClick={onSelectNote ? handleCardClick : undefined}
      onKeyDown={onSelectNote ? handleCardKeyDown : undefined}
      aria-label={note.title.trim() || "Untitled note"}
      className={cn(
        "group relative flex flex-col rounded-lg border p-3.5 transition-shadow duration-150",
        "hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        onSelectNote && "cursor-pointer",
        colorToken.surfaceClass
      )}
    >
      {/* Top-right Pin Button (hidden in Trash) */}
      {!note.isTrashed && (
        <div
          className={cn(
            "absolute top-2 right-2 transition-opacity duration-150",
            note.isPinned
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
          )}
        >
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={pinLabel}
                  aria-pressed={note.isPinned}
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePin(note);
                  }}
                  className={cn(
                    "rounded-full text-muted-foreground hover:text-foreground",
                    note.isPinned && "text-foreground"
                  )}
                >
                  <Pin
                    className={cn(
                      "size-4 transition-transform",
                      note.isPinned && "fill-current"
                    )}
                  />
                </Button>
              }
            />
            <TooltipContent>{pinLabel}</TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* Title */}
      {note.title.trim().length > 0 && (
        <h3
          className={cn(
            "mb-1.5 break-words text-base font-medium leading-snug text-foreground",
            !note.isTrashed && "pr-8"
          )}
        >
          {note.title}
        </h3>
      )}

      {/* Body or Checklist Preview */}
      {note.type === "text" ? (
        note.content.trim().length > 0 && (
          <p
            className={cn(
              "line-clamp-[10] whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/85",
              !note.title.trim() && !note.isTrashed && "pr-8"
            )}
          >
            {note.content}
          </p>
        )
      ) : (
        <div
          className={cn(
            "space-y-1.5 text-sm",
            !note.title.trim() && !note.isTrashed && "pr-8"
          )}
        >
          {visibleChecklistItems.map((item) => (
            <div key={item.id} className="flex items-start gap-2">
              <button
                type="button"
                disabled={note.isTrashed || !onToggleChecklistItem}
                aria-label={`Mark "${item.text || "item"}" as completed`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleChecklistItem?.(note.id, item.id);
                }}
                className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-foreground disabled:cursor-default disabled:hover:text-muted-foreground"
              >
                <Square className="size-4" />
              </button>
              <span className="break-words leading-snug text-foreground/85">
                {item.text}
              </span>
            </div>
          ))}

          {hiddenActiveCount > 0 && (
            <p className="pl-6 text-xs text-muted-foreground">
              +{hiddenActiveCount} more{" "}
              {hiddenActiveCount === 1 ? "item" : "items"}
            </p>
          )}

          {completedChecklistCount > 0 && (
            <div className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
              <CheckSquare className="size-3.5 shrink-0" />
              <span>
                +{completedChecklistCount} completed{" "}
                {completedChecklistCount === 1 ? "item" : "items"}
              </span>
            </div>
          )}
        </div>
      )}

      {!hasContent && (
        <p className="text-sm italic text-muted-foreground">Empty note</p>
      )}

      {/* Label Chips */}
      {noteLabels.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {noteLabels.map((label) => (
            <Badge
              key={label.id}
              variant="secondary"
              className="group/chip h-6 max-w-full gap-1 bg-foreground/8 px-2 text-xs font-normal text-foreground/85 hover:bg-foreground/12 dark:bg-foreground/12 dark:hover:bg-foreground/18"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLabel?.(label.id);
                }}
                className="truncate text-left focus-visible:outline-none"
              >
                {label.name}
              </button>
              {!note.isTrashed && onRemoveLabel && (
                <button
                  type="button"
                  aria-label={`Remove label ${label.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveLabel(note.id, label.id);
                  }}
                  className="ml-0.5 hidden rounded-full p-0.5 text-muted-foreground hover:bg-foreground/10 hover:text-foreground group-hover/chip:inline-flex focus-visible:inline-flex"
                >
                  <X className="size-3" />
                </button>
              )}
            </Badge>
          ))}
        </div>
      )}

      {/* Hover-Revealed Bottom Action Bar */}
      <div
        className={cn(
          "mt-3 -mx-1.5 -mb-1 flex items-center gap-0.5 pt-1 transition-opacity duration-150",
          "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
        )}
      >
        {note.isTrashed ? (
          <>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Restore note"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRestore(note.id);
                    }}
                    className="rounded-full text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="size-4" />
                  </Button>
                }
              />
              <TooltipContent>Restore</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete forever"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteForever(note.id);
                    }}
                    className="rounded-full text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                }
              />
              <TooltipContent>Delete forever</TooltipContent>
            </Tooltip>
          </>
        ) : (
          <>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={note.isArchived ? "Unarchive" : "Archive"}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (note.isArchived) {
                        onUnarchive(note.id);
                      } else {
                        onArchive(note.id);
                      }
                    }}
                    className="rounded-full text-muted-foreground hover:text-foreground"
                  >
                    {note.isArchived ? (
                      <ArchiveRestore className="size-4" />
                    ) : (
                      <Archive className="size-4" />
                    )}
                  </Button>
                }
              />
              <TooltipContent>
                {note.isArchived ? "Unarchive" : "Archive"}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete note"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTrash(note.id);
                    }}
                    className="rounded-full text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                }
              />
              <TooltipContent>Delete note</TooltipContent>
            </Tooltip>
          </>
        )}
      </div>
    </article>
  );
}
