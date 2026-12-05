"use client";

import * as React from "react";
import { Plus, Search, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLabels } from "@/hooks/useLabels";
import { cn } from "@/lib/utils";

export interface LabelPickerProps {
  selectedLabelIds: string[];
  onToggleLabel: (labelId: string, attached: boolean) => void;
  disabled?: boolean;
  triggerClassName?: string;
}

export function LabelPicker({
  selectedLabelIds,
  onToggleLabel,
  disabled = false,
  triggerClassName,
}: LabelPickerProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const { labels, actions } = useLabels();

  const selectedSet = React.useMemo(
    () => new Set(selectedLabelIds),
    [selectedLabelIds]
  );

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLocaleLowerCase();

  const filteredLabels = React.useMemo(() => {
    if (!normalizedQuery) return labels;
    return labels.filter((label) =>
      label.name.toLocaleLowerCase().includes(normalizedQuery)
    );
  }, [labels, normalizedQuery]);

  const canCreate =
    trimmedQuery.length > 0 &&
    !labels.some((label) => label.name.toLocaleLowerCase() === normalizedQuery);

  const handleCreateLabel = () => {
    if (!canCreate) return;
    const created = actions.addLabel(trimmedQuery);
    if (created) {
      onToggleLabel(created.id, true);
      setQuery("");
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={disabled}
                  aria-label="Add label"
                  onClick={(e) => e.stopPropagation()}
                  className={cn("rounded-full", triggerClassName)}
                />
              }
            >
              <Tag className="size-4" />
            </PopoverTrigger>
          }
        />
        <TooltipContent>Add label</TooltipContent>
      </Tooltip>

      <PopoverContent
        align="start"
        sideOffset={6}
        onClick={(e) => e.stopPropagation()}
        className="w-60 gap-2 p-2.5"
      >
        <p className="text-xs font-medium text-muted-foreground">Label note</p>

        <div className="relative flex items-center">
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && canCreate) {
                e.preventDefault();
                handleCreateLabel();
              }
            }}
            placeholder="Enter label name"
            aria-label="Enter label name"
            className="h-8 pr-7 text-xs"
          />
          <Search className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
        </div>

        <div className="max-h-48 space-y-0.5 overflow-y-auto">
          {filteredLabels.length === 0 && !canCreate ? (
            <p className="py-2 text-center text-xs text-muted-foreground">
              {labels.length === 0 ? "No labels yet" : "No matching labels"}
            </p>
          ) : (
            filteredLabels.map((label) => {
              const checked = selectedSet.has(label.id);
              return (
                <label
                  key={label.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 text-sm hover:bg-muted/70"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(next) =>
                      onToggleLabel(label.id, Boolean(next))
                    }
                  />
                  <span className="truncate text-xs text-foreground">
                    {label.name}
                  </span>
                </label>
              );
            })
          )}
        </div>

        {canCreate && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCreateLabel}
            className="h-8 w-full justify-start gap-2 border-t border-border px-1.5 pt-2 text-xs font-normal"
          >
            <Plus className="size-3.5 shrink-0" />
            <span className="truncate">Create &ldquo;{trimmedQuery}&rdquo;</span>
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
