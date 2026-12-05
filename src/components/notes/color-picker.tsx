"use client";

import * as React from "react";
import { Check, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { NOTE_COLORS } from "@/lib/colors";
import { cn } from "@/lib/utils";
import type { NoteColor } from "@/types";

export interface ColorPickerProps {
  value: NoteColor;
  onChange: (color: NoteColor) => void;
  disabled?: boolean;
  triggerClassName?: string;
}

export function ColorPicker({
  value,
  onChange,
  disabled = false,
  triggerClassName,
}: ColorPickerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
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
                  aria-label="Background options"
                  onClick={(e) => e.stopPropagation()}
                  className={cn("rounded-full", triggerClassName)}
                />
              }
            >
              <Palette className="size-4" />
            </PopoverTrigger>
          }
        />
        <TooltipContent>Background options</TooltipContent>
      </Tooltip>

      <PopoverContent
        align="start"
        sideOffset={6}
        onClick={(e) => e.stopPropagation()}
        className="w-auto p-2"
      >
        <div
          role="radiogroup"
          aria-label="Note background color"
          className="grid grid-cols-6 gap-1.5"
        >
          {NOTE_COLORS.map((token) => {
            const isSelected = value === token.id;
            return (
              <Tooltip key={token.id}>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={`Set color ${token.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange(token.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex size-7 items-center justify-center rounded-full border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        token.swatchClass,
                        isSelected &&
                          "ring-2 ring-primary ring-offset-1 ring-offset-popover"
                      )}
                    >
                      {isSelected && (
                        <Check className="size-3.5 text-foreground" />
                      )}
                    </button>
                  }
                />
                <TooltipContent>{token.label}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
