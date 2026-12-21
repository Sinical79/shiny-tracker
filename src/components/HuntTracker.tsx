"use client";

import { useState } from "react";
import HuntCard from "./HuntCard";
import NewHuntForm from "./NewHuntForm";
import { useHunts } from "@/lib/storage";

export default function HuntTracker() {
  const { hunts, addHunt, updateHunt, removeHunt } = useHunts();
  const active = hunts.filter((h) => h.foundAt === null && !h.pausedAt);
  const paused = hunts.filter((h) => h.foundAt === null && !!h.pausedAt);
  const found = hunts.filter((h) => h.foundAt !== null);
  const [formRequested, setFormRequested] = useState(false);
  const [activeCollapsed, setActiveCollapsed] = useState(false);
  const [pausedCollapsed, setPausedCollapsed] = useState(false);
  const [foundCollapsed, setFoundCollapsed] = useState(false);
  // With no active hunts the form is always shown; otherwise it stays hidden
  // until "New hunt" is clicked, and collapses again once a hunt is created.
  const showForm = active.length === 0 || formRequested;
  const totalEncounters = hunts.reduce((sum, h) => sum + h.encounters, 0);

  // The first cards on the page, in display order across the open sections, are likely
  // above the fold, so their sprites load eagerly (one of them is usually the LCP image).
  const EAGER_CARDS = 6;
  const shownBefore = (list: typeof hunts) => {
    const sections: [typeof hunts, boolean][] = [
      [active, activeCollapsed],
      [paused, pausedCollapsed],
      [found, foundCollapsed],
    ];
    let count = 0;
    for (const [l, collapsed] of sections) {
      if (l === list) break;
      if (!collapsed) count += l.length;
    }
    return count;
  };

  const renderCards = (list: typeof hunts) => {
    const offset = shownBefore(list);
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((hunt, i) => (
          <HuntCard
            key={hunt.id}
            hunt={hunt}
            eager={offset + i < EAGER_CARDS}
            onUpdate={(patch) => updateHunt(hunt.id, patch)}
            onRemove={() => removeHunt(hunt.id)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-4 gap-3 text-center">
        {[
          ["Active hunts", active.length],
          ["Paused Hunts", paused.length],
          ["Shinies found", found.length],
          ["Total encounters", totalEncounters.toLocaleString()],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <p className="text-2xl font-bold tabular-nums">{value}</p>
            <p className="text-xs text-zinc-500">{label}</p>
          </div>
        ))}
      </div>

      {showForm && (
        <NewHuntForm
          onCreate={(hunt) => {
            addHunt(hunt);
            setFormRequested(false);
          }}
          onCancel={
            active.length > 0 ? () => setFormRequested(false) : undefined
          }
        />
      )}

      {active.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              <button
                type="button"
                onClick={() => setActiveCollapsed((c) => !c)}
                aria-expanded={!activeCollapsed}
                className="flex items-center gap-2 hover:text-amber-500"
              >
                <span
                  aria-hidden
                  className={`inline-block text-sm transition-transform ${activeCollapsed ? "" : "rotate-90"}`}
                >
                  ▶
                </span>
                Active hunts
                <span className="text-sm font-normal text-zinc-500">
                  ({active.length})
                </span>
              </button>
            </h2>
            {!showForm && (
              <button
                type="button"
                onClick={() => setFormRequested(true)}
                className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-black hover:bg-amber-400"
              >
                + New hunt
              </button>
            )}
          </div>
          {!activeCollapsed && renderCards(active)}
        </section>
      )}

      {paused.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">
            <button
              type="button"
              onClick={() => setPausedCollapsed((c) => !c)}
              aria-expanded={!pausedCollapsed}
              className="flex items-center gap-2 hover:text-amber-500"
            >
              <span
                aria-hidden
                className={`inline-block text-sm transition-transform ${pausedCollapsed ? "" : "rotate-90"}`}
              >
                ▶
              </span>
              Paused hunts
              <span className="text-sm font-normal text-zinc-500">
                ({paused.length})
              </span>
            </button>
          </h2>
          {!pausedCollapsed && renderCards(paused)}
        </section>
      )}

      {found.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">
            <button
              type="button"
              onClick={() => setFoundCollapsed((c) => !c)}
              aria-expanded={!foundCollapsed}
              className="flex items-center gap-2 hover:text-amber-500"
            >
              <span
                aria-hidden
                className={`inline-block text-sm transition-transform ${foundCollapsed ? "" : "rotate-90"}`}
              >
                ▶
              </span>
              ✨ Shiny Collection
              <span className="text-sm font-normal text-zinc-500">
                ({found.length})
              </span>
            </button>
          </h2>
          {!foundCollapsed && renderCards(found)}
        </section>
      )}
    </div>
  );
}
