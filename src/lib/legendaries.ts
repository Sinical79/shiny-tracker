import { catchRateFor, type CatchTarget } from "./catch";
import { toLabel } from "./pokeapi";

const API = "https://pokeapi.co/api/v2";

/** PokeAPI's version groups (movesets, newest first) and versions (encounters) per game. */
const API_VERSIONS: Record<string, { groups: string[]; groupId: number; versions: string[] }> = {
  gsc: { groups: ["crystal", "gold-silver"], groupId: 4, versions: ["gold", "silver", "crystal"] },
  rse: { groups: ["emerald", "ruby-sapphire"], groupId: 6, versions: ["ruby", "sapphire", "emerald"] },
  frlg: { groups: ["firered-leafgreen"], groupId: 7, versions: ["firered", "leafgreen"] },
  dppt: { groups: ["platinum", "diamond-pearl"], groupId: 9, versions: ["diamond", "pearl", "platinum"] },
  hgss: { groups: ["heartgold-soulsilver"], groupId: 10, versions: ["heartgold", "soulsilver"] },
  bw: { groups: ["black-white"], groupId: 11, versions: ["black", "white"] },
  bw2: { groups: ["black-2-white-2"], groupId: 14, versions: ["black-2", "white-2"] },
  xy: { groups: ["x-y"], groupId: 15, versions: ["x", "y"] },
  oras: { groups: ["omega-ruby-alpha-sapphire"], groupId: 16, versions: ["omega-ruby", "alpha-sapphire"] },
  sm: { groups: ["sun-moon"], groupId: 17, versions: ["sun", "moon"] },
  usum: { groups: ["ultra-sun-ultra-moon"], groupId: 18, versions: ["ultra-sun", "ultra-moon"] },
  swsh: {
    groups: ["sword-shield"],
    groupId: 20,
    versions: ["sword", "shield", "the-isle-of-armor-sword", "the-isle-of-armor-shield", "the-crown-tundra-sword", "the-crown-tundra-shield"],
  },
  bdsp: {
    groups: ["brilliant-diamond-shining-pearl"],
    groupId: 23,
    versions: ["brilliant-diamond", "shining-pearl"],
  },
  sv: { groups: ["scarlet-violet"], groupId: 25, versions: ["scarlet", "violet"] },
};

export interface LevelMove {
  slug: string;
  level: number;
}

export interface Legendary extends CatchTarget {
  name: string;
  /** Moves learned by leveling up in this game, in the order they're learned. */
  levelMoves: LevelMove[];
  /** Every move it can have in this game, A-Z. */
  allMoves: string[];
}

export interface MoveSlot {
  slug: string;
  name: string;
  maxPp: number;
  pp: number;
}

interface NamedRef {
  name: string;
  url: string;
}

interface ApiPokemon {
  weight: number;
  stats: { base_stat: number; stat: NamedRef }[];
  types: { type: NamedRef }[];
  moves: {
    move: NamedRef;
    version_group_details: {
      level_learned_at: number;
      order: number | null;
      move_learn_method: NamedRef;
      version_group: NamedRef;
    }[];
  }[];
}

type ApiEncounters = {
  version_details: {
    version: NamedRef;
    encounter_details: { max_level: number; method: NamedRef }[];
  }[];
}[];

interface ApiMove {
  pp: number | null;
  past_values: { pp: number | null; version_group: NamedRef }[];
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API}/${path}`);
  if (!res.ok) throw new Error(`PokeAPI responded ${res.status}`);
  return res.json() as Promise<T>;
}

/** The level it's found at in this game, or null if PokeAPI doesn't know. */
function encounterLevel(encounters: ApiEncounters, versions: string[]): number | null {
  const levels = encounters
    .flatMap((area) => area.version_details)
    .filter((v) => versions.includes(v.version.name))
    .flatMap((v) => v.encounter_details)
    // Dynamax Adventures are guaranteed catches, not normal battles.
    .filter((d) => d.method.name !== "dynamax-adventure")
    .map((d) => d.max_level);
  return levels.length ? Math.max(...levels) : null;
}

/** Loads a legendary's stats and moves as they are in one game. Throws if PokeAPI is unreachable. */
export async function loadLegendary(
  dexNumber: number,
  name: string,
  gameId: string,
): Promise<{ legendary: Legendary; level: number | null }> {
  const { groups, versions } = API_VERSIONS[gameId];
  const [pokemon, species, encounters] = await Promise.all([
    getJson<ApiPokemon>(`pokemon/${dexNumber}`),
    getJson<{ capture_rate: number }>(`pokemon-species/${dexNumber}`),
    // Only used to guess the level, so carry on without it.
    getJson<ApiEncounters>(`pokemon/${dexNumber}/encounters`).catch((): ApiEncounters => []),
  ]);

  const stat = (id: string) => pokemon.stats.find((s) => s.stat.name === id)?.base_stat ?? 100;
  const group = groups.find((g) =>
    pokemon.moves.some((m) => m.version_group_details.some((d) => d.version_group.name === g)),
  );
  const learned = pokemon.moves.flatMap((m) =>
    m.version_group_details
      .filter((d) => d.version_group.name === group)
      .map((d) => ({
        slug: m.move.name,
        level: d.level_learned_at,
        order: d.order ?? 0,
        method: d.move_learn_method.name,
      })),
  );

  return {
    legendary: {
      name,
      dexNumber,
      catchRate: catchRateFor(dexNumber, gameId, species.capture_rate),
      baseHp: stat("hp"),
      baseSpeed: stat("speed"),
      weightKg: pokemon.weight / 10,
      types: pokemon.types.map((t) => t.type.name),
      levelMoves: learned
        .filter((m) => m.method === "level-up" && m.level > 0)
        .sort((a, b) => a.level - b.level || a.order - b.order)
        .map(({ slug, level }) => ({ slug, level })),
      allMoves: [...new Set(learned.map((m) => m.slug))].sort(),
    },
    level: encounterLevel(encounters, versions),
  };
}

/** A wild Pokémon knows the last four moves it would have learned by its level. */
export function movesAtLevel(levelMoves: LevelMove[], level: number): string[] {
  const known: string[] = [];
  for (const m of levelMoves) {
    if (m.level > level || known.includes(m.slug)) continue;
    known.push(m.slug);
    if (known.length > 4) known.shift();
  }
  return known;
}

/** Loads a move with the PP it has in this game. */
export async function loadMove(slug: string, gameId: string): Promise<MoveSlot> {
  const move = await getJson<ApiMove>(`move/${slug}`);
  // Each past value applied to the games before its version group.
  const past = move.past_values
    .filter((v) => v.pp !== null)
    .map((v) => ({ pp: v.pp, before: Number(v.version_group.url.match(/\/(\d+)\/?$/)?.[1]) }))
    .filter((v) => v.before > API_VERSIONS[gameId].groupId)
    .sort((a, b) => a.before - b.before)[0];
  const maxPp = past?.pp ?? move.pp ?? 1;
  return { slug, name: toLabel(slug), maxPp, pp: maxPp };
}
