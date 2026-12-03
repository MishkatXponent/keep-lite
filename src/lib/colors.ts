import type { NoteColor } from "@/types";

export interface NoteColorToken {
  id: NoteColor;
  label: string;
  /** Tailwind classes for card/editor surface in light and dark modes */
  surfaceClass: string;
  /** Tailwind class for color-picker swatch */
  swatchClass: string;
}

export const NOTE_COLORS: readonly NoteColorToken[] = [
  {
    id: "default",
    label: "Default",
    surfaceClass: "bg-card border-border",
    swatchClass: "bg-card border-border",
  },
  {
    id: "coral",
    label: "Coral",
    surfaceClass: "bg-red-50 border-red-200 dark:bg-red-950/60 dark:border-red-900/60",
    swatchClass: "bg-red-200 dark:bg-red-800",
  },
  {
    id: "peach",
    label: "Peach",
    surfaceClass: "bg-orange-50 border-orange-200 dark:bg-orange-950/60 dark:border-orange-900/60",
    swatchClass: "bg-orange-200 dark:bg-orange-800",
  },
  {
    id: "sand",
    label: "Sand",
    surfaceClass: "bg-amber-50 border-amber-200 dark:bg-amber-950/60 dark:border-amber-900/60",
    swatchClass: "bg-amber-200 dark:bg-amber-800",
  },
  {
    id: "mint",
    label: "Mint",
    surfaceClass: "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-900/60",
    swatchClass: "bg-emerald-200 dark:bg-emerald-800",
  },
  {
    id: "sage",
    label: "Sage",
    surfaceClass: "bg-teal-50 border-teal-200 dark:bg-teal-950/60 dark:border-teal-900/60",
    swatchClass: "bg-teal-200 dark:bg-teal-800",
  },
  {
    id: "fog",
    label: "Fog",
    surfaceClass: "bg-sky-50 border-sky-200 dark:bg-sky-950/60 dark:border-sky-900/60",
    swatchClass: "bg-sky-200 dark:bg-sky-800",
  },
  {
    id: "storm",
    label: "Storm",
    surfaceClass: "bg-blue-50 border-blue-200 dark:bg-blue-950/60 dark:border-blue-900/60",
    swatchClass: "bg-blue-200 dark:bg-blue-800",
  },
  {
    id: "dusk",
    label: "Dusk",
    surfaceClass: "bg-purple-50 border-purple-200 dark:bg-purple-950/60 dark:border-purple-900/60",
    swatchClass: "bg-purple-200 dark:bg-purple-800",
  },
  {
    id: "blossom",
    label: "Blossom",
    surfaceClass: "bg-pink-50 border-pink-200 dark:bg-pink-950/60 dark:border-pink-900/60",
    swatchClass: "bg-pink-200 dark:bg-pink-800",
  },
  {
    id: "clay",
    label: "Clay",
    surfaceClass: "bg-stone-100 border-stone-300 dark:bg-stone-900/80 dark:border-stone-700/70",
    swatchClass: "bg-stone-300 dark:bg-stone-700",
  },
  {
    id: "chalk",
    label: "Chalk",
    surfaceClass: "bg-zinc-100 border-zinc-300 dark:bg-zinc-800/80 dark:border-zinc-700/70",
    swatchClass: "bg-zinc-200 dark:bg-zinc-700",
  },
] as const;

export function getNoteColorToken(color: NoteColor): NoteColorToken {
  return NOTE_COLORS.find((token) => token.id === color) ?? NOTE_COLORS[0];
}
