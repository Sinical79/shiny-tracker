"use client";

import type { CatchConditions } from "./catch";
import type { Legendary, MoveSlot } from "./legendaries";
import { createLocalStore } from "./local-store";

/** The battle being tracked. Saved so a reload mid-battle doesn't lose the PP counts. */
export interface CatchSession extends CatchConditions {
  legendary: Legendary | null;
  /** Always four slots; null is an empty one. */
  moves: (MoveSlot | null)[];
  ballsThrown: number;
  /** Your Pokémon has Pressure, so the target's moves cost 2 PP. */
  pressure: boolean;
}

const DEFAULT_SESSION: CatchSession = {
  gameId: "",
  legendary: null,
  level: 50,
  hpPercent: 100,
  status: "none",
  turn: 1,
  dark: false,
  onWater: false,
  alreadyCaught: false,
  yourLevel: 100,
  dexTier: 0,
  catchingCharm: false,
  moves: [null, null, null, null],
  ballsThrown: 0,
  pressure: false,
};

const store = createLocalStore<CatchSession>("shiny-tracker:catch", DEFAULT_SESSION);

/** Reads the latest saved session, for use after an await. */
export function getCatchSession(): CatchSession {
  return { ...DEFAULT_SESSION, ...store.get() };
}

export function updateCatchSession(patch: Partial<CatchSession>) {
  store.set({ ...getCatchSession(), ...patch });
}

export function useCatchSession(): CatchSession {
  return { ...DEFAULT_SESSION, ...store.useValue() };
}
