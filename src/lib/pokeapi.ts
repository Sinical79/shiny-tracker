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

function toLabel(slug: string): string {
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

export function shinySpriteUrl(dexNumber: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${dexNumber}.png`;
}
