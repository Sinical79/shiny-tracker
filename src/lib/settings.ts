"use client";

import { createLocalStore } from "./local-store";
import type { Method } from "./types";

export type Theme = "system" | "light" | "dark";

export interface Settings {
  theme: Theme;
  defaultGameId: string;
  /** "" = no default; the user picks a method for each new hunt. */
  defaultMethod: Method | "";
  defaultShinyCharm: boolean;
  /** Lets each hunt's picture be clicked to pick a different sprite/model. */
  overrideSprites: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  // Empty = no default; the user picks a game for each new hunt.
  defaultGameId: "",
  defaultMethod: "",
  defaultShinyCharm: false,
  overrideSprites: false,
};

/** Must match the key read by the inline theme script in layout.tsx. */
export const SETTINGS_KEY = "shiny-tracker:settings";

const settingsStore = createLocalStore<Settings>(SETTINGS_KEY, DEFAULT_SETTINGS);

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
}

export function useSettings() {
  // Merge with defaults so settings saved by older versions gain new fields.
  const settings = { ...DEFAULT_SETTINGS, ...settingsStore.useValue() };

  return {
    settings,
    updateSettings(patch: Partial<Settings>) {
      const next = { ...DEFAULT_SETTINGS, ...settingsStore.get(), ...patch };
      settingsStore.set(next);
      if (patch.theme) applyTheme(patch.theme);
    },
  };
}
