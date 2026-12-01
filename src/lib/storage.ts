"use client";

import { createLocalStore } from "./local-store";
import type { Hunt } from "./types";

const huntStore = createLocalStore<Hunt[]>("shiny-tracker:hunts", []);

export function useHunts() {
  const hunts = huntStore.useValue();

  return {
    hunts,
    addHunt(hunt: Hunt) {
      huntStore.set([hunt, ...huntStore.get()]);
    },
    updateHunt(id: string, patch: Partial<Hunt>) {
      huntStore.set(huntStore.get().map((h) => (h.id === id ? { ...h, ...patch } : h)));
    },
    removeHunt(id: string) {
      huntStore.set(huntStore.get().filter((h) => h.id !== id));
    },
    clearHunts() {
      huntStore.set([]);
    },
  };
}
