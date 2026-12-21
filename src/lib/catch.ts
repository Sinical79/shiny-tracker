import { GAMES, getGame, type Game } from "./types";

/*
 * Catch-chance math for each generation's main-series games.
 * Formulas: https://www.dragonflycave.com/mechanics (Gen 3-9) and
 * https://github.com/pret/pokecrystal (Gen 2).
 *
 * Left out: badge penalties, O-Powers, sandwiches and other temporary boosts.
 */

export type Status = "none" | "sleep" | "freeze" | "paralysis" | "burn" | "poison";

export const STATUSES: { id: Status; label: string }[] = [
  { id: "none", label: "None" },
  { id: "sleep", label: "Asleep" },
  { id: "freeze", label: "Frozen" },
  { id: "paralysis", label: "Paralyzed" },
  { id: "burn", label: "Burned" },
  { id: "poison", label: "Poisoned" },
];

/** How many species are registered as caught; more means more critical captures (Gen 5+). */
export const DEX_TIERS: { label: string; critical: number }[] = [
  { label: "0–30", critical: 0 },
  { label: "31–150", critical: 0.5 },
  { label: "151–300", critical: 1 },
  { label: "301–450", critical: 1.5 },
  { label: "451–600", critical: 2 },
  { label: "Over 600", critical: 2.5 },
];

export type BallId =
  | "poke"
  | "great"
  | "ultra"
  | "master"
  | "net"
  | "dive"
  | "nest"
  | "repeat"
  | "timer"
  | "dusk"
  | "quick"
  | "fast"
  | "heavy"
  | "level"
  | "beast"
  | "dream";

export const BALL_LABELS: Record<BallId, string> = {
  poke: "Poké Ball",
  great: "Great Ball",
  ultra: "Ultra Ball",
  master: "Master Ball",
  net: "Net Ball",
  dive: "Dive Ball",
  nest: "Nest Ball",
  repeat: "Repeat Ball",
  timer: "Timer Ball",
  dusk: "Dusk Ball",
  quick: "Quick Ball",
  fast: "Fast Ball",
  heavy: "Heavy Ball",
  level: "Level Ball",
  beast: "Beast Ball",
  dream: "Dream Ball",
};

const BASIC: BallId[] = ["poke", "great", "ultra", "master"];
const GEN4: BallId[] = [...BASIC, "net", "dive", "nest", "repeat", "timer", "dusk", "quick"];
const APRICORN: BallId[] = ["fast", "heavy", "level"];

/** Let's Go and the Legends games use different catching systems, so they aren't listed. */
const GAME_BALLS: Record<string, BallId[]> = {
  // The Gen 2 Fast Ball is bugged and never helps with legendaries.
  gsc: [...BASIC, "heavy", "level"],
  rse: [...BASIC, "net", "dive", "nest", "repeat", "timer"],
  frlg: [...BASIC, "net", "nest", "repeat", "timer"],
  dppt: GEN4,
  hgss: [...GEN4, ...APRICORN],
  bw: GEN4,
  bw2: GEN4,
  xy: GEN4,
  oras: GEN4,
  sm: [...GEN4, ...APRICORN, "beast"],
  usum: [...GEN4, ...APRICORN, "beast"],
  swsh: [...GEN4, ...APRICORN, "beast", "dream"],
  bdsp: GEN4,
  sv: [...GEN4, ...APRICORN, "beast", "dream"],
};

export const CATCH_GAMES: Game[] = GAMES.filter((g) => g.id in GAME_BALLS);

export function ballsFor(gameId: string): BallId[] {
  return GAME_BALLS[gameId] ?? [];
}

const GEN_MAX_DEX: Record<number, number> = {
  2: 251,
  3: 386,
  4: 493,
  5: 649,
  6: 721,
  7: 807,
  8: 898,
  9: 1025,
};

/** Highest National Dex number that can exist in a game. */
export function maxDexFor(gameId: string): number {
  return gameId === "bdsp" ? 493 : GEN_MAX_DEX[getGame(gameId).generation];
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** National Dex numbers of every legendary, mythical, Ultra Beast and legendary-like Paradox. */
export const LEGENDARY_DEX: ReadonlySet<number> = new Set([
  ...range(144, 146), 150, 151,
  ...range(243, 245), ...range(249, 251),
  ...range(377, 386),
  ...range(480, 494),
  ...range(638, 649),
  ...range(716, 721),
  772, 773, ...range(785, 809),
  ...range(888, 898), 905,
  ...range(1001, 1004), ...range(1007, 1010), ...range(1014, 1017), ...range(1020, 1025),
]);

export function isUltraBeast(dex: number): boolean {
  return (dex >= 793 && dex <= 799) || (dex >= 803 && dex <= 806);
}

/** Catch rates before Omega Ruby / Alpha Sapphire made these mandatory catches harder. */
const PRE_ORAS_RATES: Record<number, number> = {
  382: 5, 383: 5, // Kyogre, Groudon
  384: 3, // Rayquaza (45 from ORAS on)
  483: 30, 484: 30, // Dialga, Palkia
  643: 45, 644: 45, // Reshiram, Zekrom
};

const CATCH_RATE_OVERRIDES: Record<string, Record<number, number>> = {
  // Ultra Sun / Ultra Moon evened out the Ultra Beasts and made Necrozma easy.
  sm: { 794: 25, 795: 255, 796: 30, 797: 25, 798: 255, 799: 15, 800: 3 },
  sv: { 384: 3, 800: 3 },
};

/** PokeAPI only has one catch rate per species; correct it for games where it differed. */
export function catchRateFor(dex: number, gameId: string, apiRate: number): number {
  const preOras = getGame(gameId).generation <= 5 || gameId === "xy";
  return (
    (preOras ? PRE_ORAS_RATES[dex] : undefined) ?? CATCH_RATE_OVERRIDES[gameId]?.[dex] ?? apiRate
  );
}

/** What the math needs to know about the wild Pokémon. */
export interface CatchTarget {
  dexNumber: number;
  catchRate: number;
  baseHp: number;
  baseSpeed: number;
  weightKg: number;
  types: string[];
}

export interface CatchConditions {
  gameId: string;
  level: number;
  /** Remaining HP, 1-100. 0 means exactly 1 HP (after False Swipe). */
  hpPercent: number;
  status: Status;
  /** Current turn, starting at 1. */
  turn: number;
  /** Night, or in a cave. */
  dark: boolean;
  /** Surfing, fishing or underwater. */
  onWater: boolean;
  alreadyCaught: boolean;
  /** Level of your Pokémon that's in battle, for the Level Ball. */
  yourLevel: number;
  /** Index into DEX_TIERS. */
  dexTier: number;
  catchingCharm: boolean;
}

/** Max HP with middling IVs. The exact value barely changes the odds. */
function estimateMaxHp(baseHp: number, level: number, generation: number): number {
  const ivs = generation === 2 ? 16 : 15;
  return Math.floor(((2 * baseHp + ivs) * level) / 100) + level + 10;
}

/** Heavy Balls add to the catch rate instead of multiplying it. */
function heavyBallBonus(kg: number, generation: number): number {
  if (generation >= 7) return kg >= 300 ? 30 : kg >= 200 ? 20 : kg >= 100 ? 0 : -20;
  if (kg >= 409.6) return 40;
  if (kg >= 307.2) return 30;
  if (kg >= 204.8) return 20;
  // Gen 4 mistakenly applies the penalty to everything under 204.8 kg.
  return generation === 2 && kg >= 102.4 ? 0 : -20;
}

function levelBallBonus(yours: number, theirs: number, generation: number): number {
  const quarter = Math.floor(yours / 4);
  const half = Math.floor(yours / 2);
  const reaches = (n: number) => (generation >= 7 ? n >= theirs : n > theirs);
  if (reaches(quarter)) return 8;
  if (reaches(half)) return 4;
  return yours > theirs ? 2 : 1;
}

/** A ball's multiplier. Heavy Balls are handled separately and return 1. */
function ballBonus(ball: BallId, target: CatchTarget, c: CatchConditions): number {
  const { generation } = getGame(c.gameId);
  if (generation >= 7 && isUltraBeast(target.dexNumber)) {
    return ball === "beast" ? 5 : 410 / 4096;
  }
  const turnsPassed = c.turn - 1;
  switch (ball) {
    case "great":
      return 1.5;
    case "ultra":
      return 2;
    case "net":
      return target.types.some((t) => t === "water" || t === "bug")
        ? generation >= 7 ? 3.5 : 3
        : 1;
    case "dive":
      return c.onWater ? 3.5 : 1;
    case "nest":
      if (generation <= 4) return Math.max(1, (40 - c.level) / 10);
      if (generation >= 6 && c.level >= 30) return 1;
      return Math.max(1, (41 - c.level) / 10);
    case "repeat":
      return c.alreadyCaught ? (generation >= 7 ? 3.5 : 3) : 1;
    case "timer":
      return generation <= 4
        ? Math.min(4, (turnsPassed + 10) / 10)
        : Math.min(4, 1 + (turnsPassed * 1229) / 4096);
    case "dusk":
      return c.dark ? (generation >= 7 ? 3 : 3.5) : 1;
    case "quick":
      return c.turn === 1 ? (generation === 4 ? 4 : 5) : 1;
    case "fast":
      return target.baseSpeed >= 100 ? 4 : 1;
    case "level":
      return levelBallBonus(c.yourLevel, c.level, generation);
    case "beast":
      return 410 / 4096;
    case "dream":
      return c.status === "sleep" ? 4 : 1;
    default:
      return 1;
  }
}

function statusBonus(status: Status, generation: number): number {
  if (status === "none") return 1;
  if (status === "sleep" || status === "freeze") return generation >= 5 ? 2.5 : 2;
  return 1.5;
}

function gen2Chance(ball: BallId, target: CatchTarget, c: CatchConditions, m: number, h: number) {
  let rate =
    ball === "heavy"
      ? Math.max(1, target.catchRate + heavyBallBonus(target.weightKg, 2))
      : Math.floor(target.catchRate * ballBonus(ball, target, c));
  rate = Math.min(255, rate);

  // Level Balls skip the HP and status steps entirely (a bug in the games).
  if (ball !== "level") {
    let m3 = 3 * m;
    let h2 = 2 * h;
    if (m3 > 255) {
      m3 = Math.floor(m3 / 4);
      h2 = Math.max(1, Math.floor(h2 / 4));
    }
    rate = Math.max(1, Math.floor(((m3 - h2) * rate) / m3));
    // Another bug: only sleep and freeze count.
    if (c.status === "sleep" || c.status === "freeze") rate += 10;
  }
  return Math.min(1, (rate + 1) / 256);
}

/** Chance (0-1) that one throw of `ball` catches the target. */
export function catchChance(ball: BallId, target: CatchTarget, c: CatchConditions): number {
  if (ball === "master") return 1;

  const { generation } = getGame(c.gameId);
  const m = estimateMaxHp(target.baseHp, c.level, generation);
  const h = c.hpPercent === 0 ? 1 : Math.max(1, Math.round((m * c.hpPercent) / 100));
  if (generation === 2) return gen2Chance(ball, target, c, m, h);

  let rate = target.catchRate;
  let bonus = ballBonus(ball, target, c);
  if (ball === "heavy") {
    rate = Math.max(1, rate + heavyBallBonus(target.weightKg, generation));
  } else if (generation === 4 && (ball === "fast" || ball === "level")) {
    // HG/SS Apricorn balls change the catch rate itself, which is capped at 255.
    rate = Math.min(255, rate * bonus);
    bonus = 1;
  }
  const status = statusBonus(c.status, generation);

  if (generation <= 4) {
    // These games round down at every step.
    const hpStep = Math.floor(((3 * m - 2 * h) * Math.floor(rate * bonus)) / (3 * m));
    const x = Math.max(1, Math.floor(hpStep * status));
    if (x >= 255) return 1;
    const root = Math.floor(Math.sqrt(Math.floor(Math.sqrt(16711680 / x))));
    return Math.min(1, Math.floor(1048560 / root) / 65536) ** 4;
  }

  let x = (((3 * m - 2 * h) * rate * bonus) / (3 * m)) * status;
  // Low-level Pokémon are easier to catch in Gen 8 and 9.
  if (generation === 8 && c.level <= 20) x *= (30 - c.level) / 10;
  if (generation === 9 && c.level <= 13) x *= (36 - 2 * c.level) / 10;
  if (x >= 255) return 1;

  // Gen 5 makes 3 shake checks and Gen 6+ makes 4; a critical capture makes only 1.
  const checks = generation === 5 ? 3 : 4;
  const shake = Math.floor(65536 * (x / 255) ** (0.75 / checks)) / 65536;
  const charm = c.catchingCharm && hasCatchingCharm(c.gameId) ? 2 : 1;
  const critical = Math.floor((x * DEX_TIERS[c.dexTier].critical * charm) / 6) / 256;
  return critical * shake + (1 - critical) * shake ** checks;
}

export function hasCatchingCharm(gameId: string): boolean {
  return gameId === "swsh" || gameId === "sv";
}

/** Throws needed to have at least a `goal` (0-1) chance of a catch. */
export function throwsFor(chance: number, goal: number): number {
  return chance >= 1 ? 1 : Math.ceil(Math.log(1 - goal) / Math.log(1 - chance));
}
