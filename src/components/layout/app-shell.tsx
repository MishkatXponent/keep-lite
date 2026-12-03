"use client";

import * as React from "react";
import { Archive, Lightbulb, Tag, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { useLabels } from "@/hooks/useLabels";
import { useNotes } from "@/hooks/useNotes";
import { usePreferences } from "@/hooks/usePreferences";
import { cn } from "@/lib/utils";
import type { ActiveView, ThemePreference } from "@/types";

function getViewTitle(activeView: ActiveView, labelName?: string): string {
  switch (activeView.type) {
    case "notes":
      return "Keep Lite";
    case "archive":
      return "Archive";
    case "trash":
      return "Trash";
    case "label":
      return labelName ?? "Label";
  }
}

function getEmptyViewCopy(activeView: ActiveView): {
  icon: React.ReactNode;
  title: string;
  description: string;
} {
  switch (activeView.type) {
    case "notes":
      return {
        icon: <Lightbulb className="size-10 text-muted-foreground/50" />,
        title: "Notes you add appear here",
        description: "Quick capture and note cards will be rendered here.",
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

export function AppShell() {
  const [activeView, setActiveView] = React.useState<ActiveView>({
    type: "notes",
  });
  const [searchQuery, setSearchQuery] = React.useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);

  const { preferences, actions: prefActions } = usePreferences();
  const { labels } = useLabels();
  const { visibleNotes, hydrated } = useNotes({
    view: activeView,
    query: searchQuery,
  });

  const activeLabelName =
    activeView.type === "label"
      ? labels.find((label) => label.id === activeView.labelId)?.name
      : undefined;

  const headerTitle = getViewTitle(activeView, activeLabelName);
  const emptyCopy = getEmptyViewCopy(activeView);

  const handleMenuClick = () => {
    if (window.innerWidth < 768) {
      setMobileSidebarOpen((prev) => !prev);
      return;
    }
    prefActions.setPreferences({
      sidebarCollapsed: !preferences.sidebarCollapsed,
    });
  };

  const handleToggleViewMode = () => {
    prefActions.setPreferences({
      viewMode: preferences.viewMode === "grid" ? "list" : "grid",
    });
  };

  const handleThemeChange = (theme: ThemePreference) => {
    prefActions.setPreferences({ theme });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header
        title={headerTitle}
        viewMode={preferences.viewMode}
        theme={preferences.theme}
        searchQuery={searchQuery}
        onMenuClick={handleMenuClick}
        onToggleViewMode={handleToggleViewMode}
        onThemeChange={handleThemeChange}
        onSearchChange={setSearchQuery}
      />

      <div className="flex flex-1">
        <Sidebar
          activeView={activeView}
          labels={labels}
          collapsed={preferences.sidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          onSelectView={setActiveView}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6">
          <div
            className={cn(
              "mx-auto w-full transition-[max-width] duration-200",
              preferences.viewMode === "grid" ? "max-w-[1200px]" : "max-w-[600px]"
            )}
          >
            {!hydrated ? (
              <div className="py-16 text-center text-sm text-muted-foreground">
                Loading notes…
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 px-6 py-16 text-center">
                <div className="mb-3">{emptyCopy.icon}</div>
                <p className="text-base font-medium text-foreground">
                  {emptyCopy.title}
                </p>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {emptyCopy.description}
                </p>
                <p className="mt-4 text-xs text-muted-foreground">
                  View: <span className="font-medium">{headerTitle}</span> ·{" "}
                  Layout:{" "}
                  <span className="font-medium">{preferences.viewMode}</span> ·{" "}
                  Matching notes:{" "}
                  <span className="font-medium">{visibleNotes.length}</span>
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
