export type NoteColor =
  | "default"
  | "coral"
  | "peach"
  | "sand"
  | "mint"
  | "sage"
  | "fog"
  | "storm"
  | "dusk"
  | "blossom"
  | "clay"
  | "chalk";

export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  order: number;
}

export interface Label {
  id: string;
  name: string;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  type: "text" | "checklist";
  checklistItems: ChecklistItem[];
  color: NoteColor;
  labelIds: string[];
  isPinned: boolean;
  isArchived: boolean;
  isTrashed: boolean;
  createdAt: string;
  updatedAt: string;
  trashedAt?: string;
}

export type ViewMode = "grid" | "list";
export type ThemePreference = "light" | "dark" | "system";

export interface UserPreferences {
  viewMode: ViewMode;
  theme: ThemePreference;
  sidebarCollapsed: boolean;
}

export type ActiveView =
  | { type: "notes" }
  | { type: "archive" }
  | { type: "trash" }
  | { type: "label"; labelId: string };
