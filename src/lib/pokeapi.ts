import { getGame } from "./types";
import { XY_MODEL_MAX_DEX, xyModelUrl } from "./xyModels";

export interface Species {
  /** PokeAPI slug, e.g. "mr-mime". */
  slug: string;
  /** Display name, e.g. "Mr. Mime". */
  label: string;
  dexNumber: number;
}

// Names that don't survive simple "hyphen → space, capitalize" formatting.
const LABEL_OVERRIDES: Record<string, string> = {
  "nidoran-f": "Nidoran♀",
  "nidoran-m": "Nidoran♂",
  "mr-mime": "Mr. Mime",
  "mime-jr": "Mime Jr.",
  "mr-rime": "Mr. Rime",
  farfetchd: "Farfetch'd",
  sirfetchd: "Sirfetch'd",
  "type-null": "Type: Null",
  "flabebe": "Flabébé",
  "porygon-z": "Porygon-Z",
  "ho-oh": "Ho-Oh",
  "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o",
  "kommo-o": "Kommo-o",
};

export function toLabel(slug: string): string {
  return (
    LABEL_OVERRIDES[slug] ??
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")
  );
}

/** Lowercase and strip everything but letters/digits, so "mr. mime" matches "mr-mime". */
export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/♀/g, "f")
    .replace(/♂/g, "m")
    .replace(/[^a-z0-9]/g, "");
}

let speciesPromise: Promise<Species[]> | null = null;

/** Fetches every species name once per page load. Returns [] if PokeAPI is unreachable. */
export function loadSpecies(): Promise<Species[]> {
  speciesPromise ??= fetch("https://pokeapi.co/api/v2/pokemon-species?limit=2000")
    .then((res) => {
      if (!res.ok) throw new Error(`PokeAPI responded ${res.status}`);
      return res.json() as Promise<{ results: { name: string; url: string }[] }>;
    })
    .then((data) =>
      data.results
        .map((r) => ({
          slug: r.name,
          label: toLabel(r.name),
          dexNumber: Number(r.url.match(/\/(\d+)\/?$/)?.[1]),
        }))
        .filter((s) => s.dexNumber > 0)
        .sort((a, b) => a.dexNumber - b.dexNumber),
    )
    .catch(() => {
      speciesPromise = null; // allow a retry next time
      return [];
    });
  return speciesPromise;
}

/** Looks up a Pokémon's National Dex number by name via PokeAPI. */
export async function lookupDexNumber(name: string): Promise<number | null> {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  if (!slug) return null;
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${slug}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { id: number };
    return data.id;
  } catch {
    return null;
  }
}

const SPRITE_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export interface SpriteStyle {
  id: string;
  label: string;
  /** Path under SPRITE_BASE, without the trailing "/{dex}.{ext}". */
  path: string;
  /** Builds the URL instead of path, for sprites hosted outside PokeAPI. */
  url?: (dexNumber: number) => string;
  ext: "png" | "gif";
  /** Highest National Dex number this style covers. Omit for every Pokémon. */
  maxDex?: number;
  /** Pixel art wants pixelated scaling; smooth renders don't. */
  pixelated: boolean;
}

/** Every shiny sprite/model a hunt's picture can be overridden with. */
export const SPRITE_STYLES: SpriteStyle[] = [
  { id: "showdown", label: "Animated 3D", path: "other/showdown/shiny", ext: "gif", pixelated: false },
  { id: "home", label: "3D (still, Pokémon HOME)",path: "other/home/shiny", ext: "png", pixelated: false },
  { id: "artwork", label: "Official artwork", path: "other/official-artwork/shiny", ext: "png", pixelated: false },
  { id: "modern", label: "Modern sprite", path: "shiny", ext: "png", pixelated: true },
  { id: "gold", label: "Gold", path: "versions/generation-ii/gold/shiny", ext: "png", maxDex: 251, pixelated: true },
  { id: "silver", label: "Silver", path: "versions/generation-ii/silver/shiny", ext: "png", maxDex: 251, pixelated: true },
  { id: "crystal", label: "Crystal", path: "versions/generation-ii/crystal/shiny", ext: "png", maxDex: 251, pixelated: true },
  { id: "gen3", label: "Ruby / Sapphire / Emerald / FireRed / LeafGreen", path: "versions/generation-iii/emerald/shiny", ext: "png", maxDex: 386, pixelated: true },
  { id: "dppt", label: "Diamond / Pearl / Platinum", path: "versions/generation-iv/platinum/shiny", ext: "png", maxDex: 493, pixelated: true },
  { id: "hgss", label: "HeartGold / SoulSilver", path: "versions/generation-iv/heartgold-soulsilver/shiny", ext: "png", maxDex: 493, pixelated: true },
  { id: "bw-animated", label: "Black / White (animated)", path: "versions/generation-v/black-white/animated/shiny", ext: "gif", maxDex: 649, pixelated: true },
  { id: "bw", label: "Black / White", path: "versions/generation-v/black-white/shiny", ext: "png", maxDex: 649, pixelated: true },
  // PokeAPI has no animated X/Y set, so these come from Project Pokémon's X/Y model rips.
  { id: "xy", label: "X / Y (animated)", path: "", url: xyModelUrl, ext: "gif", maxDex: XY_MODEL_MAX_DEX, pixelated: false },
  { id: "xy-still", label: "X / Y (still)", path: "versions/generation-vi/x-y/shiny", ext: "png", maxDex: 721, pixelated: false },
];

const STYLE_BY_ID = new Map(SPRITE_STYLES.map((s) => [s.id, s]));

// Style ids that were merged into one; hunts may still have the old id saved.
const MERGED_STYLE_IDS: Record<string, string> = {
  "ruby-sapphire": "gen3",
  emerald: "gen3",
  frlg: "gen3",
  "diamond-pearl": "dppt",
  platinum: "dppt",
};

/** Maps a saved style id to its current id (old ids of merged styles included). */
export function normalizeSpriteStyleId(id: string): string;
export function normalizeSpriteStyleId(id: string | undefined): string | undefined;
export function normalizeSpriteStyleId(id: string | undefined): string | undefined {
  return id === undefined ? undefined : (MERGED_STYLE_IDS[id] ?? id);
}

// Games that get their own era-accurate sprite by default; Gen 6+ use the animated 3D model.
const GAME_DEFAULT_STYLE: Record<string, string> = {
  gsc: "crystal",
  rse: "gen3",
  frlg: "gen3",
  dppt: "dppt",
  hgss: "hgss",
  bw: "bw-animated",
  bw2: "bw-animated",
};

export function getSpriteStyle(id: string): SpriteStyle | undefined {
  return STYLE_BY_ID.get(normalizeSpriteStyleId(id));
}

/** Whether a style has a sprite for this Pokémon (it may still 404 for a few). */
export function styleCovers(style: SpriteStyle, dexNumber: number): boolean {
  return style.maxDex === undefined || dexNumber <= style.maxDex;
}

export function spriteStyleUrl(style: SpriteStyle, dexNumber: number): string {
  return style.url?.(dexNumber) ?? `${SPRITE_BASE}/${style.path}/${dexNumber}.${style.ext}`;
}

/** The modern static shiny sprite. Also the fallback when another sprite is missing. */
export function staticShinySpriteUrl(dexNumber: number): string {
  return spriteStyleUrl(STYLE_BY_ID.get("modern")!, dexNumber);
}

/**
 * The sprite style a hunt shows. An override wins when it covers the Pokémon.
 * Otherwise Gen 2–5 games use that game's own sprite (animated in Gen 5) and
 * Gen 6+ games use the animated 3D model (Showdown's GIFs, which a few Pokémon
 * lack, so show staticShinySpriteUrl if it fails to load); Pokémon that didn't
 * exist yet in that game use the modern static one.
 */
export function resolveSpriteStyle(
  dexNumber: number,
  gameId?: string,
  overrideId?: string,
): SpriteStyle {
  const override = overrideId ? getSpriteStyle(overrideId) : undefined;
  if (override && styleCovers(override, dexNumber)) return override;

  const gameStyle = gameId ? STYLE_BY_ID.get(GAME_DEFAULT_STYLE[gameId]) : undefined;
  if (gameStyle && styleCovers(gameStyle, dexNumber)) return gameStyle;
  if (gameId && getGame(gameId).generation >= 6) return STYLE_BY_ID.get("showdown")!;
  return STYLE_BY_ID.get("modern")!;
}
