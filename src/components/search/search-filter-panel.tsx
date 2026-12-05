"use client";

import * as React from "react";
import { Check, CheckSquare, Palette, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NOTE_COLORS } from "@/lib/colors";
import type { SearchFilters } from "@/lib/note-operations";
import { cn } from "@/lib/utils";
import type { Label, NoteColor } from "@/types";

export interface SearchFilterPanelProps {
  filters: SearchFilters;
  labels: Label[];
  onFiltersChange: (next: SearchFilters) => void;
  className?: string;
}

export function SearchFilterPanel({
  filters,
  labels,
  onFiltersChange,
  className,
}: SearchFilterPanelProps) {
  const selectedLabelIds = filters.labelIds ?? [];
  const hasStructuredFilters = Boolean(
    filters.listsOnly || filters.color || selectedLabelIds.length > 0
  );

  const handleToggleLists = () => {
    onFiltersChange({
      ...filters,
      listsOnly: filters.listsOnly ? undefined : true,
    });
  };

  const handleToggleLabel = (labelId: string) => {
    const exists = selectedLabelIds.includes(labelId);
    const nextLabelIds = exists
      ? selectedLabelIds.filter((id) => id !== labelId)
      : [...selectedLabelIds, labelId];

    onFiltersChange({
      ...filters,
      labelIds: nextLabelIds.length > 0 ? nextLabelIds : undefined,
    });
  };

  const handleToggleColor = (color: NoteColor) => {
    onFiltersChange({
      ...filters,
      color: filters.color === color ? undefined : color,
    });
  };

  const handleClearFilters = () => {
    onFiltersChange({
      ...filters,
      listsOnly: undefined,
      labelIds: undefined,
      color: undefined,
    });
  };

  return (
    <div
      role="region"
      aria-label="Search filters"
      className={cn(
        "rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-sm",
        className
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Filter notes
        </span>
        {hasStructuredFilters && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleClearFilters}
            className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>

      <div className="space-y-3.5">
        {/* Types */}
        <section aria-label="Filter by type" className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <CheckSquare className="size-3.5" aria-hidden="true" />
            <span>Types</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={Boolean(filters.listsOnly)}
              onClick={handleToggleLists}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filters.listsOnly
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              <CheckSquare className="size-3.5" aria-hidden="true" />
              Lists
            </button>
          </div>
        </section>

        {/* Labels */}
        <section aria-label="Filter by label" className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Tag className="size-3.5" aria-hidden="true" />
            <span>Labels</span>
          </div>
          {labels.length === 0 ? (
            <p className="text-xs text-muted-foreground">No labels yet</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {labels.map((label) => {
                const isSelected = selectedLabelIds.includes(label.id);
                return (
                  <button
                    key={label.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleLabel(label.id)}
                    className={cn(
                      "inline-flex max-w-44 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    )}
                  >
                    <Tag className="size-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Colors */}
        <section aria-label="Filter by color" className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Palette className="size-3.5" aria-hidden="true" />
            <span>Colors</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {NOTE_COLORS.map((token) => {
              const isSelected = filters.color === token.id;
              return (
                <Tooltip key={token.id}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        aria-label={`Filter by ${token.label} color`}
                        aria-pressed={isSelected}
                        onClick={() => handleToggleColor(token.id)}
                        className={cn(
                          "relative flex size-7 items-center justify-center rounded-full border transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
                          token.swatchClass,
                          isSelected
                            ? "border-primary ring-2 ring-primary/40"
                            : "border-border"
                        )}
                      >
                        {isSelected && (
                          <Check
                            className="size-3.5 text-foreground"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    }
                  />
                  <TooltipContent>{token.label}</TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
