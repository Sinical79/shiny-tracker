"use client";

import { useState } from "react";
import { getCatchSession, updateCatchSession, useCatchSession } from "@/lib/catch-session";
import { loadMove, movesAtLevel, type MoveSlot } from "@/lib/legendaries";
import { toLabel } from "@/lib/pokeapi";

const smallButton =
  "rounded-lg border border-zinc-300 px-2 py-1 text-sm hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800";

/** Loads the moves the Pokémon knows at its level, padded to four slots. */
export async function loadDefaultMoves(
  levelMoves: Parameters<typeof movesAtLevel>[0],
  level: number,
  gameId: string,
): Promise<(MoveSlot | null)[]> {
  const moves = await Promise.all(movesAtLevel(levelMoves, level).map((m) => loadMove(m, gameId)));
  return [0, 1, 2, 3].map((i) => moves[i] ?? null);
}

/** Counts down the PP of the legendary's moves, so you know when it will start using Struggle. */
export default function MoveTracker() {
  const session = useCatchSession();
  const { legendary, moves, turn, pressure, ballsThrown, level, gameId } = session;
  const [error, setError] = useState("");
  if (!legendary) return null;

  const known = moves.filter((m) => m !== null);
  const ppLeft = known.reduce((sum, m) => sum + m.pp, 0);

  function setMove(index: number, move: MoveSlot | null) {
    updateCatchSession({
      moves: getCatchSession().moves.map((m, i) => (i === index ? move : m)),
    });
  }

  /** Runs a PokeAPI load, then saves it unless the Pokémon or game changed meanwhile. */
  async function load<T>(request: Promise<T>, save: (result: T) => void) {
    setError("");
    try {
      const result = await request;
      const now = getCatchSession();
      if (now.gameId === gameId && now.legendary?.dexNumber === legendary?.dexNumber) save(result);
    } catch {
      setError("Couldn't load move data from PokeAPI. Check your connection and try again.");
    }
  }

  function chooseMove(index: number, slug: string) {
    if (!slug) setMove(index, null);
    else load(loadMove(slug, gameId), (move) => setMove(index, move));
  }

  function spendPp(index: number, move: MoveSlot) {
    setMove(index, { ...move, pp: Math.max(0, move.pp - (pressure ? 2 : 1)) });
    updateCatchSession({ turn: turn + 1 });
  }

  return (
    <section className="grid gap-2 rounded-2xl border border-zinc-200 bg-white p-3 md:col-span-2 lg:col-span-1 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Its moves</h2>
        <button
          type="button"
          className={smallButton}
          onClick={() =>
            load(loadDefaultMoves(legendary.levelMoves, level, gameId), (loaded) =>
              updateCatchSession({ moves: loaded }),
            )
          }
          disabled={legendary.levelMoves.length === 0}
        >
          Fill in Lv. {level} moves
        </button>
      </div>

      <p className="text-xs text-zinc-500">
        {legendary.allMoves.length === 0
          ? "PokeAPI has no moves for this Pokémon in this game, so PP can't be tracked."
          : "Press Used when it attacks to spend PP and go to the next turn. Change any move that doesn't match your game."}
      </p>

      {legendary.allMoves.length > 0 && (
        <ul className="grid gap-2">
          {moves.map((move, i) => (
            <li key={i} className="flex items-center gap-2">
              <select
                aria-label={`Move ${i + 1}`}
                value={move?.slug ?? ""}
                onChange={(e) => chooseMove(i, e.target.value)}
                className="w-0 min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-1 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="">No move</option>
                {legendary.allMoves.map((slug) => (
                  <option key={slug} value={slug}>
                    {toLabel(slug)}
                  </option>
                ))}
              </select>
              {move && (
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-sm tabular-nums ${
                      move.pp === 0
                        ? "font-semibold text-red-600 dark:text-red-400"
                        : move.pp <= move.maxPp / 4
                          ? "font-semibold text-amber-700 dark:text-amber-400"
                          : ""
                    }`}
                  >
                    {move.pp}/{move.maxPp} PP
                  </span>
                  <span className="flex gap-1">
                    <button
                      type="button"
                      className={smallButton}
                      aria-label={`Give back 1 PP to ${move.name}`}
                      disabled={move.pp >= move.maxPp}
                      onClick={() => setMove(i, { ...move, pp: move.pp + 1 })}
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      className="rounded-lg bg-amber-500 px-2 py-1 text-sm font-semibold text-black hover:bg-amber-400 disabled:opacity-40"
                      aria-label={`${move.name} used`}
                      disabled={move.pp === 0}
                      onClick={() => spendPp(i, move)}
                    >
                      Used
                    </button>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {known.length > 0 && ppLeft <= 5 && (
        <p role="status" className="text-sm font-semibold text-red-600 dark:text-red-400">
          {ppLeft === 0
            ? "Out of PP! It will use Struggle, and the recoil can knock it out. Catch it now."
            : `Only ${ppLeft} PP left before it starts using Struggle, which can knock it out.`}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <button
          type="button"
          className={smallButton}
          onClick={() => updateCatchSession({ turn: turn + 1 })}
        >
          Didn&apos;t attack
        </button>
        <span className="flex items-center gap-1.5">
          Balls thrown <span className="tabular-nums font-semibold">{ballsThrown}</span>
          <button
            type="button"
            className={smallButton}
            aria-label="Remove a thrown ball"
            disabled={ballsThrown === 0}
            onClick={() => updateCatchSession({ ballsThrown: ballsThrown - 1 })}
          >
            −
          </button>
          <button
            type="button"
            className={smallButton}
            aria-label="Add a thrown ball"
            onClick={() => updateCatchSession({ ballsThrown: ballsThrown + 1 })}
          >
            +
          </button>
        </span>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={pressure}
            onChange={(e) => updateCatchSession({ pressure: e.target.checked })}
          />
          My Pokémon has Pressure (2 PP per move)
        </label>
      </div>
    </section>
  );
}
