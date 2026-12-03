"use client";

import { Lightbulb, Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ViewToggle } from "@/components/layout/view-toggle";
import type { ThemePreference, ViewMode } from "@/types";

interface HeaderProps {
  title: string;
  viewMode: ViewMode;
  theme: ThemePreference;
  searchQuery: string;
  onMenuClick: () => void;
  onToggleViewMode: () => void;
  onThemeChange: (theme: ThemePreference) => void;
  onSearchChange: (query: string) => void;
}

export function Header({
  title,
  viewMode,
  theme,
  searchQuery,
  onMenuClick,
  onToggleViewMode,
  onThemeChange,
  onSearchChange,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/95 px-3 backdrop-blur sm:px-4">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                onClick={onMenuClick}
                aria-label="Main menu"
                className="shrink-0 rounded-full"
              >
                <Menu className="size-5" />
              </Button>
            }
          />
          <TooltipContent>Main menu</TooltipContent>
        </Tooltip>

        <div className="flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-amber-950 shadow-xs dark:bg-amber-500">
            <Lightbulb className="size-5" />
          </div>
          <span className="truncate text-lg font-medium tracking-tight text-foreground">
            {title}
          </span>
        </div>
      </div>

      <div className="mx-2 hidden max-w-xl flex-1 sm:block">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            aria-label="Search notes"
            className="h-10 w-full rounded-lg border-transparent bg-muted/70 pl-9 pr-3 shadow-none transition-colors focus-visible:border-border focus-visible:bg-background"
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <ViewToggle viewMode={viewMode} onToggle={onToggleViewMode} />
        <ThemeToggle value={theme} onChange={onThemeChange} />
      </div>
    </header>
  );
}
