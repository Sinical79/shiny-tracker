"use client";

import HuntCard from "./HuntCard";
import NewHuntForm from "./NewHuntForm";
import { useHunts } from "@/lib/storage";

export default function HuntTracker() {
  const { hunts, addHunt, updateHunt, removeHunt } = useHunts();
  const active = hunts.filter((h) => h.foundAt === null);
  const found = hunts.filter((h) => h.foundAt !== null);
  const totalEncounters = hunts.reduce((sum, h) => sum + h.encounters, 0);

  const renderCards = (list: typeof hunts) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((hunt) => (
        <HuntCard
          key={hunt.id}
          hunt={hunt}
          onUpdate={(patch) => updateHunt(hunt.id, patch)}
          onRemove={() => removeHunt(hunt.id)}
        />
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          ["Active hunts", active.length],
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

      <NewHuntForm onCreate={addHunt} />

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Active hunts</h2>
        {active.length > 0 ? (
          renderCards(active)
        ) : (
          <p className="text-sm text-zinc-500">No active hunts. Start one above!</p>
        )}
      </section>

      {found.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">✨ Shiny collection</h2>
          {renderCards(found)}
        </section>
      )}
    </div>
  );
}
