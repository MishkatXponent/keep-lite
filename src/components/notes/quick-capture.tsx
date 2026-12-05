"use client";

import * as React from "react";
import { CheckSquare, Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { NoteDraft } from "@/lib/note-operations";
import { cn } from "@/lib/utils";

export interface QuickCaptureProps {
  onCreateNote: (draft: NoteDraft) => void;
  defaultLabelIds?: string[];
  className?: string;
}

export function QuickCapture({
  onCreateNote,
  defaultLabelIds,
  className,
}: QuickCaptureProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [mode, setMode] = React.useState<"text" | "checklist">("text");
  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [isPinned, setIsPinned] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);

  const resetAndCollapse = React.useCallback(() => {
    setTitle("");
    setContent("");
    setIsPinned(false);
    setMode("text");
    setIsExpanded(false);
  }, []);

  const commitAndClose = React.useCallback(() => {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (mode === "checklist") {
      const checklistItems = content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((text, order) => ({
          id: crypto.randomUUID(),
          text,
          isCompleted: false,
          order,
        }));

      if (trimmedTitle.length > 0 || checklistItems.length > 0) {
        onCreateNote({
          title: trimmedTitle,
          content: "",
          type: "checklist",
          checklistItems,
          isPinned,
          labelIds: defaultLabelIds ? [...defaultLabelIds] : [],
        });
      }
    } else if (trimmedTitle.length > 0 || trimmedContent.length > 0) {
      onCreateNote({
        title: trimmedTitle,
        content: trimmedContent,
        type: "text",
        isPinned,
        labelIds: defaultLabelIds ? [...defaultLabelIds] : [],
      });
    }

    resetAndCollapse();
  }, [
    content,
    defaultLabelIds,
    isPinned,
    mode,
    onCreateNote,
    resetAndCollapse,
    title,
  ]);

  const expand = (nextMode: "text" | "checklist") => {
    setMode(nextMode);
    setIsExpanded(true);
  };

  // Focus body textarea when expanding
  React.useEffect(() => {
    if (isExpanded) {
      bodyRef.current?.focus();
    }
  }, [isExpanded]);

  // Auto-grow textarea height
  React.useEffect(() => {
    const textarea = bodyRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [content, isExpanded]);

  // Commit and collapse when clicking outside
  React.useEffect(() => {
    if (!isExpanded) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        commitAndClose();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [commitAndClose, isExpanded]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      commitAndClose();
    }
  };

  const pinLabel = isPinned ? "Unpin note" : "Pin note";

  return (
    <div
      ref={containerRef}
      onKeyDown={isExpanded ? handleKeyDown : undefined}
      className={cn("mx-auto mb-8 w-full max-w-[600px]", className)}
    >
      {!isExpanded ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-2 shadow-sm transition-shadow hover:shadow-md">
          <button
            type="button"
            onClick={() => expand("text")}
            className="flex-1 py-1 text-left text-sm font-medium text-muted-foreground focus-visible:outline-none"
          >
            Take a note...
          </button>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="New list"
                  onClick={() => expand("checklist")}
                  className="shrink-0 rounded-full text-muted-foreground hover:text-foreground"
                >
                  <CheckSquare className="size-4" />
                </Button>
              }
            />
            <TooltipContent>New list</TooltipContent>
          </Tooltip>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card shadow-md">
          {/* Title Row + Pin Toggle */}
          <div className="flex items-center gap-2 px-4 pt-3 pb-1">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              aria-label="Note title"
              className="w-full bg-transparent text-base font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
            />

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={pinLabel}
                    aria-pressed={isPinned}
                    onClick={() => setIsPinned((prev) => !prev)}
                    className={cn(
                      "shrink-0 rounded-full text-muted-foreground hover:text-foreground",
                      isPinned && "text-foreground"
                    )}
                  >
                    <Pin className={cn("size-4", isPinned && "fill-current")} />
                  </Button>
                }
              />
              <TooltipContent>{pinLabel}</TooltipContent>
            </Tooltip>
          </div>

          {/* Body / Checklist Area */}
          <div className="px-4 py-1.5">
            <textarea
              ref={bodyRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                mode === "checklist"
                  ? "List items (one per line)..."
                  : "Take a note..."
              }
              aria-label={mode === "checklist" ? "List items" : "Note body"}
              rows={2}
              className="max-h-80 w-full resize-none bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>

          {/* Bottom Toolbar */}
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={
                        mode === "checklist"
                          ? "Switch to text note"
                          : "Switch to checklist"
                      }
                      aria-pressed={mode === "checklist"}
                      onClick={() =>
                        setMode((prev) =>
                          prev === "checklist" ? "text" : "checklist"
                        )
                      }
                      className={cn(
                        "rounded-full text-muted-foreground hover:text-foreground",
                        mode === "checklist" && "bg-muted text-foreground"
                      )}
                    >
                      <CheckSquare className="size-4" />
                    </Button>
                  }
                />
                <TooltipContent>
                  {mode === "checklist"
                    ? "Hide checkboxes"
                    : "Show checkboxes"}
                </TooltipContent>
              </Tooltip>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={commitAndClose}
              className="font-medium text-foreground"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
