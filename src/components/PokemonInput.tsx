"use client";

import { useId, useState } from "react";
import ShinySprite from "@/components/ShinySprite";
import { loadSpecies, normalizeName, type Species } from "@/lib/pokeapi";

const MAX_SUGGESTIONS = 8;

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Called when the user picks a suggestion. */
  onPick: (species: Species) => void;
  /** The selected game, so suggestions show that game's sprite. */
  gameId?: string;
  /** Only suggest species up to this National Dex number. */
  maxDexNumber?: number;
  /** Only suggest species with these National Dex numbers. */
  dexNumbers?: ReadonlySet<number>;
  placeholder?: string;
  className?: string;
}

/**
 * Names that start with the query come first, then names that contain it.
 * An empty query lists every species, so clicking the box shows something to pick.
 */
function findMatches(species: Species[], query: string): Species[] {
  const q = normalizeName(query);
  if (!q) return species;
  const starts: Species[] = [];
  const contains: Species[] = [];
  for (const s of species) {
    const n = normalizeName(s.label);
    if (n.startsWith(q)) starts.push(s);
    else if (n.includes(q)) contains.push(s);
  }
  return [...starts, ...contains].slice(0, MAX_SUGGESTIONS);
}

export default function PokemonInput({
  value,
  onChange,
  onPick,
  gameId,
  maxDexNumber,
  dexNumbers,
  placeholder = "e.g. Ralts",
  className,
}: Props) {
  const listId = useId();
  const [species, setSpecies] = useState<Species[]>([]);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);

  const available = species.filter(
    (s) =>
      (!maxDexNumber || s.dexNumber <= maxDexNumber) &&
      (!dexNumbers || dexNumbers.has(s.dexNumber)),
  );
  const matches = open ? findMatches(available, value) : [];
  // Hide the list once the box exactly matches the only suggestion (i.e. after picking).
  const showList =
    matches.length > 0 && !(matches.length === 1 && matches[0].label === value);

  function pick(s: Species) {
    onChange(s.label);
    onPick(s);
    setOpen(false);
  }

  function handleFocus() {
    if (!open) setHighlight(0);
    setOpen(true);
    if (species.length === 0) loadSpecies().then(setSpecies);
  }

  function moveHighlight(next: number) {
    setHighlight(next);
    // The full list scrolls, so keep the highlighted option in view.
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && e.key === "ArrowDown") {
      handleFocus();
      return;
    }
    if (!showList) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveHighlight((highlight + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveHighlight((highlight - 1 + matches.length) % matches.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(matches[Math.min(highlight, matches.length - 1)]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <input
        className={className}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setHighlight(0);
        }}
        onFocus={handleFocus}
        onClick={handleFocus}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList ? `${listId}-${highlight}` : undefined}
        required
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-10 mt-1 max-h-80 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {matches.map((s, i) => (
            <li
              key={s.slug}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === highlight}
              // mousedown (not click) so it fires before the input's blur closes the list
              onMouseDown={(e) => {
                e.preventDefault();
                pick(s);
              }}
              onMouseEnter={() => setHighlight(i)}
              className={`flex cursor-pointer items-center gap-2 px-2 py-1 text-sm ${
                i === highlight ? "bg-amber-100 dark:bg-amber-900/40" : ""
              }`}
            >
              <ShinySprite
                dexNumber={s.dexNumber}
                gameId={gameId}
                size={32}
                alt=""
              />
              <span className="flex-1">{s.label}</span>
              <span className="font-mono text-xs text-zinc-500">
                #{String(s.dexNumber).padStart(4, "0")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
