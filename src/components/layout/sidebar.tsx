"use client";

import * as React from "react";
import { Archive, Lightbulb, Tag, Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { ActiveView, Label } from "@/types";

interface SidebarProps {
  activeView: ActiveView;
  labels: Label[];
  collapsed: boolean;
  mobileOpen: boolean;
  onSelectView: (view: ActiveView) => void;
  onCloseMobile: () => void;
}

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  collapsed: boolean;
  onClick: () => void;
}

function isSameView(a: ActiveView, b: ActiveView): boolean {
  if (a.type !== b.type) return false;
  if (a.type === "label" && b.type === "label") {
    return a.labelId === b.labelId;
  }
  return true;
}

function NavItem({ icon, label, active, collapsed, onClick }: NavItemProps) {
  const button = (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      className={cn(
        "flex h-12 w-full items-center gap-5 rounded-r-full px-6 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        collapsed && "justify-center rounded-full px-0 mx-auto w-12",
        active
          ? "bg-amber-100 text-amber-950 dark:bg-amber-500/20 dark:text-amber-100"
          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
      )}
    >
      <span className="shrink-0">{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
    </button>
  );

  if (!collapsed) {
    return button;
  }

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

export function Sidebar({
  activeView,
  labels,
  collapsed,
  mobileOpen,
  onSelectView,
  onCloseMobile,
}: SidebarProps) {
  React.useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavigate = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const renderNavItems = (isCollapsed: boolean) => (
    <nav aria-label="Primary navigation" className="flex flex-col gap-1 py-2 pr-2">
      <NavItem
        icon={<Lightbulb className="size-5" />}
        label="Notes"
        active={isSameView(activeView, { type: "notes" })}
        collapsed={isCollapsed}
        onClick={() => handleNavigate({ type: "notes" })}
      />

      {labels.map((label) => (
        <NavItem
          key={label.id}
          icon={<Tag className="size-5" />}
          label={label.name}
          active={isSameView(activeView, { type: "label", labelId: label.id })}
          collapsed={isCollapsed}
          onClick={() => handleNavigate({ type: "label", labelId: label.id })}
        />
      ))}

      <NavItem
        icon={<Archive className="size-5" />}
        label="Archive"
        active={isSameView(activeView, { type: "archive" })}
        collapsed={isCollapsed}
        onClick={() => handleNavigate({ type: "archive" })}
      />

      <NavItem
        icon={<Trash2 className="size-5" />}
        label="Trash"
        active={isSameView(activeView, { type: "trash" })}
        collapsed={isCollapsed}
        onClick={() => handleNavigate({ type: "trash" })}
      />
    </nav>
  );

  return (
    <>
      {/* Desktop collapsible rail */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-transparent bg-background transition-[width] duration-200 md:block",
          collapsed ? "w-[72px] px-1" : "w-[280px]"
        )}
      >
        {renderNavItems(collapsed)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex h-full w-[280px] flex-col bg-background pt-2 shadow-xl">
            {renderNavItems(false)}
          </aside>
        </div>
      )}
    </>
  );
}
