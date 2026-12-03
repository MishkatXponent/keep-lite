"use client";

import { LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ViewMode } from "@/types";

interface ViewToggleProps {
  viewMode: ViewMode;
  onToggle: () => void;
}

export function ViewToggle({ viewMode, onToggle }: ViewToggleProps) {
  const isGrid = viewMode === "grid";
  const label = isGrid ? "List view" : "Grid view";

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            aria-label={label}
            className="rounded-full"
          >
            {isGrid ? (
              <List className="size-5" />
            ) : (
              <LayoutGrid className="size-5" />
            )}
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
