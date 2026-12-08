export type Method =
  | "random-encounters"
  | "soft-reset"
  | "masuda"
  | "custom"
  | "odd-egg"
  | "shiny-parent-breeding"
  | "radar-hunting"
  | "chain-fishing"
  | "friend-safari"
  | "dexnav-chaining"
  | "sos-chaining"
  | "wormhole-hunting"
  | "catch-combo"
  | "brilliant-encounters"
  | "dynamax-adventures"
  | "mass-outbreaks"
  | "massive-mass-outbreaks"
  | "sv-outbreaks"
  | "hyperspace-distortions";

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
  /** Sprite style id (see SPRITE_STYLES) chosen to replace the game's default picture. */
  spriteStyle?: string;
  startedAt: string; // ISO date
  foundAt: string | null; // ISO date, null while still hunting
  /** ISO date the hunt was paused; null/missing while it's being actively hunted. */
  pausedAt?: string | null;
  notes: string;
}

export interface Game {
  id: string;
  name: string;
  generation: number;
  /** Highest National Dex number catchable in the game. Omit for no limit. */
  maxDexNumber?: number;
}

export const GAMES: Game[] = [
  { id: "gsc", name: "Gold / Silver / Crystal", generation: 2, maxDexNumber: 251 },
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
  { id: "plza", name: "Legends: ZA", generation: 9},
];

/* Methods available in all games. */
/* Custom is incase I forgot a method or have the odds incorrect. */
export const METHODS: { id: Method; label: string }[] = [
  { id: "random-encounters", label: "Random encounters" },
  { id: "soft-reset", label: "Soft resets" },
  { id: "custom", label: "Other (set odds yourself)" },
];

/* Methods available in Gold / Silver / Crystal. */
export const GSC_METHODS: { id: Method; label: string }[] = [
  { id: "odd-egg", label: "Odd Egg" },
  { id: "shiny-parent-breeding", label: "Shiny Parent Breeding" },
];

/* Methods available in Diamond / Pearl / Platinum. */
export const DPPT_METHODS: { id: Method; label: string }[] = [
  { id: "radar-hunting", label: "Radar Hunting" },
  { id: "masuda", label: "Masuda method" },
];

/* Methods available in HeartGold / SoulSilver. */
export const HGSS_METHODS: { id: Method; label: string }[] = [
  { id: "masuda", label: "Masuda method" },
];

/* Methods available in Black / White / Black2 / White2. */
export const BW_B2W2_METHODS: { id: Method; label: string }[] = [
  { id: "masuda", label: "Masuda method" },
];

/* Methods available in X / Y. */
export const XY_METHODS: { id: Method; label: string }[] = [
  { id: "radar-hunting", label: "Radar Hunting" },
  { id: "masuda", label: "Masuda method" },
  { id: "chain-fishing", label: "Chain Fishing" },
  { id: "friend-safari", label: "Friend Safari" },
];

/* Methods available in Omega Ruby / Alpha Sapphire. */
export const ORAS_METHODS: { id: Method; label: string }[] = [
  { id: "masuda", label: "Masuda method" },
  { id: "chain-fishing", label: "Chain Fishing" },
  { id: "dexnav-chaining", label: "DexNav Chaining" },
];

/* Methods available in Sun / Moon. */
export const SM_METHODS: { id: Method; label: string }[] = [
  { id: "masuda", label: "Masuda method" },
  { id: "sos-chaining", label: "SOS Chaining" },
];

/* Methods available in Ultra Sun / Ultra Moon. */
export const USUM_METHODS: { id: Method; label: string }[] = [
  { id: "masuda", label: "Masuda method" },
  { id: "sos-chaining", label: "SOS Chaining" },
  { id: "wormhole-hunting", label: "Non Legendary Ultra Wormhole Encounter"}
];

/* Methods available in Let's Go Eevee / Let's Go Pikachu. */
export const LGPE_METHODS: { id: Method; label: string }[] = [
  { id: "catch-combo", label: "Catch Combo" },
];

/* Methods available in Sword / Shield. */
export const SWSH_METHODS: { id: Method; label: string }[] = [
  { id: "masuda", label: "Masuda method" },
  { id: "brilliant-encounters", label: "Brilliant Encounters" },
  { id: "dynamax-adventures", label: "Dynamax Adventures"}
];

/* Methods available in Brilliant Diamond / Shining Pearl. */
export const BDSP_METHODS: { id: Method; label: string }[] = [
  { id: "masuda", label: "Masuda method" },
];

/* Methods available in Pokemon Legends Arceus. */
export const PLA_METHODS: { id: Method; label: string }[] = [
  { id: "mass-outbreaks", label: "Mass Outbreaks" },
  { id: "massive-mass-outbreaks", label: "Massive Mass Outbreaks"}
];

/* Methods available in Scarlet / Violet. */
export const SV_METHODS: { id: Method; label: string }[] = [
  { id: "masuda", label: "Masuda method" },
  { id: "sv-outbreaks", label: "SV Outbreaks" },
];

/* Methods available in Legends ZA. */
export const PLZA_METHODS: { id: Method; label: string }[] = [
  { id: "hyperspace-distortions", label: "Hyperspace Distortions" },
];

export function getGame(id: string): Game {
  return GAMES.find((g) => g.id === id) ?? GAMES[GAMES.length - 1];
}
