"use client";

import { useRef } from "react";
import { useHunts } from "@/lib/storage";
import { oddsDenominator } from "@/lib/odds";
import {
  BDSP_METHODS,
  BW_B2W2_METHODS,
  DPPT_METHODS,
  GSC_METHODS,
  HGSS_METHODS,
  LGPE_METHODS,
  METHODS,
  ORAS_METHODS,
  PLA_METHODS,
  PLZA_METHODS,
  SM_METHODS,
  SV_METHODS,
  SWSH_METHODS,
  USUM_METHODS,
  XY_METHODS,
  getGame,
  type Hunt,
} from "@/lib/types";

const ALL_METHODS = [
  ...METHODS,
  ...GSC_METHODS,
  ...DPPT_METHODS,
  ...HGSS_METHODS,
  ...BW_B2W2_METHODS,
  ...XY_METHODS,
  ...ORAS_METHODS,
  ...SM_METHODS,
  ...USUM_METHODS,
  ...LGPE_METHODS,
  ...SWSH_METHODS,
  ...BDSP_METHODS,
  ...PLA_METHODS,
  ...SV_METHODS,
  ...PLZA_METHODS,
];

function methodLabel(id: string): string {
  return ALL_METHODS.find((m) => m.id === id)?.label ?? id;
}

// const DAY_MS = 24 * 60 * 60 * 1000;

// function huntDays(hunt: Hunt): number {
//   const end = hunt.foundAt ? Date.parse(hunt.foundAt) : Date.now();
//   return Math.max(0, (end - Date.parse(hunt.startedAt)) / DAY_MS);
// }

function formatDays(days: number): string {
  if (days < 1) return "< 1 day";
  const d = Math.round(days);
  return `${d} day${d === 1 ? "" : "s"}`;
}

/** Counts hunts by a key, largest first. */
function tally(hunts: Hunt[], key: (h: Hunt) => string): [string, number][] {
  const counts = new Map<string, number>();
  for (const h of hunts) counts.set(key(h), (counts.get(key(h)) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
      <div className="text-xs uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 truncate text-xs text-zinc-500">{sub}</div>}
    </div>
  );
}

function BarList({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <section className="grid gap-2">
      <h3 className="text-sm font-medium">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No shinies yet.</p>
      ) : (
        <ul className="grid gap-1.5">
          {rows.map(([label, n]) => (
            <li key={label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 text-sm">
              <span className="truncate">{label}</span>
              <span className="tabular-nums text-zinc-500">{n}</span>
              <div className="col-span-2 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-amber-500"
                  style={{ width: `${(n / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function StatsButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { hunts } = useHunts();

  const found = hunts.filter((h) => h.foundAt !== null);
  const active = hunts.filter((h) => h.foundAt === null && !h.pausedAt);
  const paused = hunts.filter((h) => h.foundAt === null && !!h.pausedAt);

  const totalEncounters = hunts.reduce((sum, h) => sum + h.encounters, 0);
  const foundEncounters = found.reduce((sum, h) => sum + h.encounters, 0);
  const avgPerShiny = found.length ? Math.round(foundEncounters / found.length) : null;

  // Luck = encounters taken relative to the odds; lower is luckier.
  const byLuck = [...found]
    .map((h) => ({ hunt: h, ratio: h.encounters / oddsDenominator(h) }))
    .sort((a, b) => a.ratio - b.ratio);
  const luckiest = byLuck[0];
  const unluckiest = byLuck.length > 1 ? byLuck[byLuck.length - 1] : undefined;

  const longest = [...hunts].sort((a, b) => b.encounters - a.encounters)[0];
  const shortest = [...hunts].sort((a, b) => a.encounters - b.encounters)[0];
  //const totalDays = hunts.reduce((sum, h) => sum + huntDays(h), 0);

  const byGame = tally(found, (h) => getGame(h.gameId).name);
  const byMethod = tally(found, (h) => methodLabel(h.method));

  const fmt = (n: number) => n.toLocaleString();
  const luckSub = (x: { hunt: Hunt; ratio: number }) =>
    `${fmt(x.hunt.encounters)} encounters · ${x.ratio.toFixed(2)}× odds`;

  return (
    <>
      <button
        onClick={() => dialogRef.current?.showModal()}
        aria-label="Stats"
        title="Stats"
        className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
          aria-hidden
        >
          <path d="M3 3v18h18" />
          <path d="M7 16v-5" />
          <path d="M12 16V7" />
          <path d="M17 16v-8" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        // Close when clicking the backdrop (the dialog element itself, outside the panel).
        onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
        className="m-auto max-h-[calc(100%-2rem)] w-[min(48rem,calc(100%-2rem))] rounded-2xl border border-zinc-200 bg-white p-0 text-foreground backdrop:bg-black/50 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex flex-col gap-6 p-6">
          <header className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Stats</h2>
            <button
              onClick={() => dialogRef.current?.close()}
              aria-label="Close stats"
              className="rounded-full px-2 text-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              ×
            </button>
          </header>

          {hunts.length === 0 ? (
            <p className="py-10 text-center text-zinc-500">
              No hunts yet. Start one to see your stats here.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <StatTile label="Shinies found" value={fmt(found.length)} />
                <StatTile label="Total Number of encounters" value={fmt(totalEncounters)} />
                <StatTile
                  label="Avgerage encounters per shiny"
                  value={avgPerShiny === null ? "—" : fmt(avgPerShiny)}
                  // sub="encounters"
                />
                {/* <StatTile label="Time hunting" value={formatDays(totalDays)} sub="across all hunts" /> */}
                <StatTile
                  label="Shortest hunt by encounters"
                  value={shortest ? fmt(shortest.encounters) : "—"}
                  sub={shortest?.pokemon}
                />
                <StatTile
                  label="Longest hunt by encounters"
                  value={longest ? fmt(longest.encounters) : "—"}
                  sub={longest?.pokemon}
                />
                <StatTile
                  label="Completion"
                  value={`${Math.round((found.length / hunts.length) * 100)}%`}
                  sub="of hunts found"
                />
              </div>

              {luckiest && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <StatTile 
                    label="Luckiest find by odds" 
                    value={luckiest.hunt.pokemon} 
                    sub={luckSub(luckiest)} 
                  />
                  {unluckiest && (
                    <StatTile
                      label="Hardest find by odds"
                      value={unluckiest.hunt.pokemon}
                      sub={luckSub(unluckiest)}
                    />
                  )}
                </div>
              )}

              <div className="grid gap-6 sm:grid-cols-2">
                <BarList title="Shinies by game" rows={byGame} />
                <BarList title="Shinies by method" rows={byMethod} />
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
