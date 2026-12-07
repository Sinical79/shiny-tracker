"use client";

import { useState } from "react";
import PokemonInput from "./PokemonInput";
import { lookupDexNumber, type Species } from "@/lib/pokeapi";
import { useSettings } from "@/lib/settings";
import { GAMES, GSC_METHODS, DPPT_METHODS, HGSS_METHODS, BW_B2W2_METHODS, XY_METHODS, ORAS_METHODS, SM_METHODS, USUM_METHODS, LGPE_METHODS, SWSH_METHODS, BDSP_METHODS, PLA_METHODS, SV_METHODS, PLZA_METHODS, METHODS, getGame, type Hunt, type Method} from "@/lib/types";

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

export default function NewHuntForm({
  onCreate,
  onCancel,
}: {
  onCreate: (hunt: Hunt) => void;
  onCancel?: () => void;
}) {
  const { settings } = useSettings();
  const [pokemon, setPokemon] = useState("");
  // Set when chosen from the suggestions, so we already know the dex number.
  const [picked, setPicked] = useState<Species | null>(null);
  // null = "use the default from settings" until the user picks something.
  const [pickedGameId, setGameId] = useState<string | null>(null);
  const [pickedCharm, setShinyCharm] = useState<boolean | null>(null);
  // null = use the settings default ("" there means the user must pick a method).
  const [pickedMethod, setMethod] = useState<Method | null>(null);
  const method = pickedMethod ?? settings.defaultMethod;
  const gameId = pickedGameId ?? settings.defaultGameId;
  const shinyCharm = pickedCharm ?? settings.defaultShinyCharm;
  const [customOdds, setCustomOdds] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const game = gameId ? getGame(gameId) : null;
  const maxDexNumber = game?.maxDexNumber;

  // Until a game is chosen, leave the charm toggle usable.
  const charmAvailable = !gameId || getGame(gameId).generation >= 5;

  let otherMethods: typeof METHODS = [];
  if (gameId === "gsc") {
    otherMethods = GSC_METHODS;
  } else if (gameId === "dppt") {
    otherMethods = DPPT_METHODS;
  } else if (gameId === "hgss") {
    otherMethods = HGSS_METHODS;
  } else if (gameId === "bw" || gameId === "bw2") {
    otherMethods = BW_B2W2_METHODS;
  } else if (gameId === "xy") {
    otherMethods = XY_METHODS;
  } else if (gameId === "oras") {
    otherMethods = ORAS_METHODS;
  } else if (gameId === "sm") {
    otherMethods = SM_METHODS;
  } else if (gameId === "usum") {
    otherMethods = USUM_METHODS;
  } else if (gameId === "lgpe") {
    otherMethods = LGPE_METHODS;
  } else if (gameId === "swsh") {
    otherMethods = SWSH_METHODS;
  } else if (gameId === "bdsp") {
    otherMethods = BDSP_METHODS;
  } else if (gameId === "pla") {
    otherMethods = PLA_METHODS;
  } else if (gameId === "sv") {
    otherMethods = SV_METHODS;
  } else if (gameId === "plza") {
    otherMethods = PLZA_METHODS;
  }

  const methods = [...METHODS, ...otherMethods];

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pokemon.trim() || !gameId || !method) return;
    setSaving(true);
    setError("");
    const dexNumber = picked?.dexNumber ?? (await lookupDexNumber(pokemon));
    if (maxDexNumber && dexNumber !== null && dexNumber > maxDexNumber) {
      setError(`${pokemon.trim()} isn't available in ${game?.name}.`);
      setSaving(false);
      return;
    }
    onCreate({
      id: crypto.randomUUID(),
      pokemon: pokemon.trim(),
      dexNumber,
      gameId,
      method,
      shinyCharm: charmAvailable && shinyCharm,
      customOdds: method === "custom" ? Number(customOdds) || null : null,
      encounters: 0,
      step: 1,
      startedAt: new Date().toISOString(),
      foundAt: null,
      notes: "",
    });
    setPokemon("");
    setPicked(null);
    setSaving(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="flex items-center justify-between sm:col-span-2">
        <h2 className="text-lg font-semibold">Start a new hunt</h2>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            Cancel
          </button>
        )}
      </div>

      <label className="grid gap-1 text-sm">
        Pokémon
        <PokemonInput
          className={inputClass}
          value={pokemon}
          onChange={(value) => {
            setPokemon(value);
            setPicked(null);
            setError("");
          }}
          onPick={setPicked}
          gameId={gameId}
          maxDexNumber={maxDexNumber}
        />
      </label>

      <label className="grid gap-1 text-sm">
        Game
        <select
          className={inputClass}
          value={gameId}
          onChange={(e) => {
            setGameId(e.target.value);
            setError("");
          }}
          required
        >
          <option value="" disabled>
            Choose a game…
          </option>
          {GAMES.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-sm">
        Method
        <select
          className={inputClass}
          value={method}
          onChange={(e) => setMethod(e.target.value as Method)}
          required
        >
          <option value="" disabled>
            Choose a method…
          </option>
          {methods.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      {method === "custom" ? (
        <label className="grid gap-1 text-sm">
          Odds (1 in …)
          <input
            className={inputClass}
            type="number"
            min={1}
            value={customOdds}
            onChange={(e) => setCustomOdds(e.target.value)}
            placeholder="512"
            required
          />
        </label>
      ) : (
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input
            type="checkbox"
            checked={charmAvailable && shinyCharm}
            disabled={!charmAvailable}
            onChange={(e) => setShinyCharm(e.target.checked)}
          />
          Shiny Charm {!charmAvailable && <span className="text-zinc-500">(Gen 5+)</span>}
        </label>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 disabled:opacity-50 sm:col-span-2"
      >
        {saving ? "Adding…" : "Add hunt"}
      </button>
    </form>
  );
}
