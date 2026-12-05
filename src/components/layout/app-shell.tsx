"use client";

import * as React from "react";
import { TrashBanner, UndoToast } from "@/components/feedback";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { NotesContainer, QuickCapture } from "@/components/notes";
import { SearchFilterPanel } from "@/components/search/search-filter-panel";
import { useLabels } from "@/hooks/useLabels";
import { useNotes } from "@/hooks/useNotes";
import { usePreferences } from "@/hooks/usePreferences";
import type { SearchFilters } from "@/lib/note-operations";
import { cn } from "@/lib/utils";
import type { ActiveView, Note, ThemePreference } from "@/types";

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

export function AppShell() {
  const [activeView, setActiveView] = React.useState<ActiveView>({
    type: "notes",
  });
  const [searchFilters, setSearchFilters] = React.useState<SearchFilters>({});
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);

  const { preferences, actions: prefActions } = usePreferences();
  const { labels } = useLabels();
  const {
    visibleNotes,
    hydrated,
    actions: noteActions,
  } = useNotes({
    ...searchFilters,
    view: activeView,
  });

  const searchQuery = searchFilters.query ?? "";

  const activeLabelName =
    activeView.type === "label"
      ? labels.find((label) => label.id === activeView.labelId)?.name
      : undefined;

  const headerTitle = getViewTitle(activeView, activeLabelName);
  const showQuickCapture =
    activeView.type === "notes" || activeView.type === "label";
  const defaultCaptureLabelIds = React.useMemo(
    () => (activeView.type === "label" ? [activeView.labelId] : undefined),
    [activeView]
  );

  const handleTogglePin = React.useCallback(
    (note: Note) => {
      noteActions.updateNote(note.id, { isPinned: !note.isPinned });
    },
    [noteActions]
  );

  const handleToggleChecklistItem = React.useCallback(
    (noteId: string, itemId: string) => {
      const target = visibleNotes.find((note) => note.id === noteId);
      if (!target || target.isTrashed) return;
      noteActions.updateNote(noteId, {
        checklistItems: target.checklistItems.map((item) =>
          item.id === itemId
            ? { ...item, isCompleted: !item.isCompleted }
            : item
        ),
      });
    },
    [noteActions, visibleNotes]
  );

  const handleRemoveLabel = React.useCallback(
    (noteId: string, labelId: string) => {
      noteActions.setLabelsMany([noteId], labelId, false);
    },
    [noteActions]
  );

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
        onSearchChange={(query) =>
          setSearchFilters((prev) => ({ ...prev, query }))
        }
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
              <>
                {showQuickCapture && (
                  <QuickCapture
                    onCreateNote={(draft) => noteActions.addNote(draft)}
                    defaultLabelIds={defaultCaptureLabelIds}
                  />
                )}

                {activeView.type !== "trash" && (
                  <SearchFilterPanel
                    filters={searchFilters}
                    labels={labels}
                    onFiltersChange={setSearchFilters}
                    className="mb-6"
                  />
                )}

                {activeView.type === "trash" && <TrashBanner />}

                <NotesContainer
                  notes={visibleNotes}
                  labels={labels}
                  viewMode={preferences.viewMode}
                  activeView={activeView}
                  searchQuery={searchQuery}
                  onTogglePin={handleTogglePin}
                  onArchive={(noteId) => noteActions.archive([noteId])}
                  onUnarchive={(noteId) => noteActions.unarchive([noteId])}
                  onTrash={(noteId) => noteActions.trash([noteId])}
                  onRestore={(noteId) => noteActions.restore(noteId)}
                  onDeleteForever={(noteId) =>
                    noteActions.deleteForever([noteId])
                  }
                  onToggleChecklistItem={handleToggleChecklistItem}
                  onSelectLabel={(labelId) =>
                    setActiveView({ type: "label", labelId })
                  }
                  onRemoveLabel={handleRemoveLabel}
                />
              </>
            )}
          </div>
        </main>
      </div>

      <UndoToast />
    </div>
  );
}
