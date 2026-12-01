export type Method = "random" | "soft-reset" | "masuda" | "custom";

export interface Hunt {
  id: string;
  pokemon: string;
  /** National Dex number, if it could be resolved. Used for the sprite. */
  dexNumber: number | null;
  gameId: string;
  method: Method;
  shinyCharm: boolean;
  /** Only used when method === "custom", e.g. 512 means 1/512. */
  customOdds: number | null;
  encounters: number;
  /** How much the counter buttons change `encounters` by. Missing on older saves: treat as 1. */
  step?: number;
  startedAt: string; // ISO date
  foundAt: string | null; // ISO date, null while still hunting
  notes: string;
}

export interface Game {
  id: string;
  name: string;
  generation: number;
}

export const GAMES: Game[] = [
  { id: "gsc", name: "Gold / Silver / Crystal", generation: 2 },
  { id: "rse", name: "Ruby / Sapphire / Emerald", generation: 3 },
  { id: "frlg", name: "FireRed / LeafGreen", generation: 3 },
  { id: "dppt", name: "Diamond / Pearl / Platinum", generation: 4 },
  { id: "hgss", name: "HeartGold / SoulSilver", generation: 4 },
  { id: "bw", name: "Black / White", generation: 5 },
  { id: "bw2", name: "Black 2 / White 2", generation: 5 },
  { id: "xy", name: "X / Y", generation: 6 },
  { id: "oras", name: "Omega Ruby / Alpha Sapphire", generation: 6 },
  { id: "sm", name: "Sun / Moon", generation: 7 },
  { id: "usum", name: "Ultra Sun / Ultra Moon", generation: 7 },
  { id: "lgpe", name: "Let's Go Pikachu / Eevee", generation: 7 },
  { id: "swsh", name: "Sword / Shield", generation: 8 },
  { id: "bdsp", name: "Brilliant Diamond / Shining Pearl", generation: 8 },
  { id: "pla", name: "Legends: Arceus", generation: 8 },
  { id: "sv", name: "Scarlet / Violet", generation: 9 },
];

export const METHODS: { id: Method; label: string }[] = [
  { id: "random", label: "Random encounters" },
  { id: "soft-reset", label: "Soft resets" },
  { id: "masuda", label: "Masuda method" },
  { id: "custom", label: "Other (set odds yourself)" },
];

export function getGame(id: string): Game {
  return GAMES.find((g) => g.id === id) ?? GAMES[GAMES.length - 1];
}
