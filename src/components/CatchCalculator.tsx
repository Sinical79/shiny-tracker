"use client";

import { useId, useRef, useState } from "react";
import GameSelect from "./GameSelect";
import MoveTracker, { loadDefaultMoves } from "./MoveTracker";
import PokemonInput from "./PokemonInput";
import ShinySprite from "./ShinySprite";
import {
  BALL_LABELS,
  CATCH_GAMES,
  DEX_TIERS,
  LEGENDARY_DEX,
  STATUSES,
  ballsFor,
  catchChance,
  hasCatchingCharm,
  maxDexFor,
  throwsFor,
  type Status,
} from "@/lib/catch";
import { getCatchSession, updateCatchSession, useCatchSession } from "@/lib/catch-session";
import { loadLegendary } from "@/lib/legendaries";
import { useSettings } from "@/lib/settings";
import { getGame } from "@/lib/types";

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900";
const panelClass =
  "rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950";

const NEW_BATTLE = { hpPercent: 100, status: "none", turn: 1, ballsThrown: 0 } as const;

function formatChance(chance: number): string {
  if (chance >= 1) return "100%";
  // Don't let rounding claim a catch is guaranteed.
  return `${Math.min(99.9, chance * 100).toFixed(chance < 0.1 ? 2 : 1)}%`;
}

/** A whole-number box that can be cleared while typing; it saves only valid values. */
function NumberInput({
  label,
  value,
  min = 1,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="grid gap-0.5 text-sm">
      {label}
      <input
        className={inputClass}
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = Number(e.target.value);
          if (Number.isInteger(n) && n >= min && n <= max) onChange(n);
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  );
}

export default function CatchCalculator() {
  const session = useCatchSession();
  const { settings } = useSettings();
  const gameLabelId = useId();
  const hpId = useId();
  // What's typed in the Pokémon box; null shows the loaded Pokémon's name.
  const [query, setQuery] = useState<string | null>(null);
  const [loadingName, setLoadingName] = useState("");
  const [error, setError] = useState("");
  // Only the latest request may save its result.
  const latestRequest = useRef(0);

  const { legendary } = session;
  const defaultGameId = CATCH_GAMES.some((g) => g.id === settings.defaultGameId)
    ? settings.defaultGameId
    : "";
  const gameId = session.gameId || defaultGameId;
  const generation = gameId ? getGame(gameId).generation : 0;

  async function load(dexNumber: number, name: string, forGameId: string) {
    const request = ++latestRequest.current;
    setLoadingName(name);
    setError("");
    try {
      const { legendary: loaded, level } = await loadLegendary(dexNumber, name, forGameId);
      const newLevel = level ?? getCatchSession().level;
      const moves = await loadDefaultMoves(loaded.levelMoves, newLevel, forGameId);
      if (request !== latestRequest.current) return;
      updateCatchSession({
        ...NEW_BATTLE,
        gameId: forGameId,
        legendary: loaded,
        level: newLevel,
        moves,
      });
      setQuery(null);
    } catch {
      if (request !== latestRequest.current) return;
      setError(`Couldn't load ${name} from PokeAPI. Check your connection and pick it again.`);
    }
    setLoadingName("");
  }

  function changeGame(id: string) {
    const current = legendary;
    // Another game means other stats, moves and odds, so drop the old ones right away.
    updateCatchSession({ gameId: id, legendary: null });
    latestRequest.current++;
    setLoadingName("");
    setError("");
    setQuery(null);
    if (!current) return;
    if (current.dexNumber > maxDexFor(id)) {
      setError(`${current.name} isn't in ${getGame(id).name}.`);
    } else {
      load(current.dexNumber, current.name, id);
    }
  }

  function startNewBattle() {
    updateCatchSession({
      ...NEW_BATTLE,
      moves: session.moves.map((m) => m && { ...m, pp: m.maxPp }),
    });
  }

  const conditions = { ...session, gameId };
  const balls = legendary
    ? ballsFor(gameId)
        .map((ball) => ({ ball, chance: catchChance(ball, legendary, conditions) }))
        .sort((a, b) => b.chance - a.chance)
    : [];
  const best = balls.find((b) => b.ball !== "master");

  return (
    <div className="flex flex-col gap-3">
      <section className={`flex flex-wrap items-end gap-3 ${panelClass}`}>
        <div className="grid min-w-40 flex-1 gap-0.5 text-sm">
          <span id={gameLabelId}>Game</span>
          <GameSelect
            className={inputClass}
            labelId={gameLabelId}
            value={gameId}
            onChange={changeGame}
            games={CATCH_GAMES}
          />
        </div>
        {gameId && (
          <label className="grid min-w-40 flex-1 gap-0.5 text-sm">
            Legendary
            <PokemonInput
              className={inputClass}
              value={query ?? legendary?.name ?? ""}
              onChange={setQuery}
              onPick={(s) => load(s.dexNumber, s.label, gameId)}
              gameId={gameId}
              maxDexNumber={maxDexFor(gameId)}
              dexNumbers={LEGENDARY_DEX}
              placeholder="e.g. Rayquaza"
            />
          </label>
        )}
        {legendary && (
          <button
            type="button"
            onClick={startNewBattle}
            className="rounded-lg border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            New battle
          </button>
        )}
        {!legendary && (
          <p className="w-full text-xs text-zinc-500">
            Let&apos;s Go, Legends: Arceus and Legends: ZA aren&apos;t listed because catching works
            differently in them.
          </p>
        )}
        {loadingName && (
          <p role="status" className="w-full text-sm text-zinc-500">
            Loading {loadingName}…
          </p>
        )}
        {error && (
          <p role="alert" className="w-full text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </section>

      {legendary && best && (
          <div className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
            <section className={`grid gap-2 ${panelClass}`}>
              <div className="flex items-center gap-3">
                <ShinySprite
                  dexNumber={legendary.dexNumber}
                  gameId={gameId}
                  size={72}
                  alt={`Shiny ${legendary.name}`}
                />
                <div className="min-w-0 flex-1 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={hpId}>
                      HP left{" "}
                      <span className="font-semibold tabular-nums">
                        {session.hpPercent === 0 ? "1 HP" : `${session.hpPercent}%`}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => updateCatchSession({ hpPercent: 0 })}
                      className="text-amber-700 hover:underline dark:text-amber-400"
                    >
                      Set to 1 HP
                    </button>
                  </div>
                  <input
                    id={hpId}
                    type="range"
                    min={0}
                    max={100}
                    value={session.hpPercent}
                    aria-valuetext={session.hpPercent === 0 ? "1 HP" : `${session.hpPercent}%`}
                    onChange={(e) => updateCatchSession({ hpPercent: Number(e.target.value) })}
                    className="block w-full accent-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                <label className="grid gap-0.5 text-sm">
                  Status
                  <select
                    className={inputClass}
                    value={session.status}
                    onChange={(e) => updateCatchSession({ status: e.target.value as Status })}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
                <NumberInput
                  label="Turn"
                  value={session.turn}
                  max={999}
                  onChange={(turn) => updateCatchSession({ turn })}
                />
                <NumberInput
                  label="Its level"
                  value={session.level}
                  max={100}
                  onChange={(level) => updateCatchSession({ level })}
                />
                <NumberInput
                  label="Catch rate"
                  value={legendary.catchRate}
                  max={255}
                  onChange={(catchRate) =>
                    updateCatchSession({ legendary: { ...legendary, catchRate } })
                  }
                />
                {ballsFor(gameId).includes("level") && (
                  <NumberInput
                    label="Your level"
                    value={session.yourLevel}
                    max={100}
                    onChange={(yourLevel) => updateCatchSession({ yourLevel })}
                  />
                )}
                {generation >= 5 && (
                  <label className="grid gap-0.5 text-sm">
                    Species caught
                    <select
                      className={inputClass}
                      value={session.dexTier}
                      onChange={(e) => updateCatchSession({ dexTier: Number(e.target.value) })}
                    >
                      {DEX_TIERS.map((t, i) => (
                        <option key={t.label} value={i}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <div className="grid gap-1 text-sm">
                {generation >= 4 && (
                  <Checkbox
                    label="Night or in a cave"
                    checked={session.dark}
                    onChange={(dark) => updateCatchSession({ dark })}
                  />
                )}
                {ballsFor(gameId).includes("dive") && (
                  <Checkbox
                    label={generation === 3 ? "Underwater" : "On or in water"}
                    checked={session.onWater}
                    onChange={(onWater) => updateCatchSession({ onWater })}
                  />
                )}
                {generation >= 3 && (
                  <Checkbox
                    label="Already caught this species"
                    checked={session.alreadyCaught}
                    onChange={(alreadyCaught) => updateCatchSession({ alreadyCaught })}
                  />
                )}
                {hasCatchingCharm(gameId) && (
                  <Checkbox
                    label="Catching Charm"
                    checked={session.catchingCharm}
                    onChange={(catchingCharm) => updateCatchSession({ catchingCharm })}
                  />
                )}
              </div>
            </section>

            <section className={`grid gap-2 ${panelClass}`}>
              <div>
                <h2 className="text-xs text-zinc-500">Best ball right now</h2>
                <p className="text-lg font-bold leading-tight">
                  {BALL_LABELS[best.ball]}{" "}
                  <span className="tabular-nums">{formatChance(best.chance)}</span>
                </p>
                <p className="text-xs text-zinc-500">
                  {best.chance >= 1
                    ? "A guaranteed catch."
                    : `50% chance within ${throwsFor(best.chance, 0.5).toLocaleString()} throws, 90% within ${throwsFor(best.chance, 0.9).toLocaleString()}.`}
                </p>
              </div>
              <div>
                <h3 className="text-xs text-zinc-500">Chance per throw (average throws)</h3>
                <ol className="columns-2 gap-4 text-xs">
                  {balls.map(({ ball, chance }) => (
                    <li
                      key={ball}
                      className={`flex break-inside-avoid justify-between gap-1 whitespace-nowrap border-b border-zinc-200 py-0.5 dark:border-zinc-800 ${
                        ball === best.ball ? "font-semibold" : ""
                      }`}
                    >
                      {/* The heading already says these are balls. */}
                      <span>{BALL_LABELS[ball].replace(/ Ball$/, "")}</span>
                      <span className="tabular-nums">
                        {formatChance(chance)}{" "}
                        <span className="font-normal text-zinc-500">
                          ({Math.round(1 / chance).toLocaleString()})
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <p className="text-xs text-zinc-500">
                {generation >= 8 && "Assumes all 8 badges. "}
                {generation >= 3 && "Premier and Luxury work like Poké."}
              </p>
            </section>

            <MoveTracker />
          </div>
      )}
    </div>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
