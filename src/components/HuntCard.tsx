"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import GameName from "@/components/GameName";
import ShinySprite from "@/components/ShinySprite";
import SpritePicker from "@/components/SpritePicker";
import { useSettings } from "@/lib/settings";
import { chanceByNow, formatPercent, oddsDenominator } from "@/lib/odds";
import { GSC_METHODS, METHODS, type Hunt } from "@/lib/types";

const SHINY_CHARM_SPRITE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/shiny-charm.png";

interface Props {
  hunt: Hunt;
  onUpdate: (patch: Partial<Hunt>) => void;
  onRemove: () => void;
  /** Load the sprite right away, for cards visible on page load. */
  eager?: boolean;
}

export default function HuntCard({ hunt, onUpdate, onRemove, eager = false }: Props) {
  const countStep = hunt.step ?? 1;
  // What's typed in the step box, so it can be briefly empty while editing.
  const [stepDraft, setStepDraft] = useState<string | null>(null);
  // Non-null while the encounter number is being edited.
  const [countDraft, setCountDraft] = useState<string | null>(null);
  const skipCommit = useRef(false);

  function commitCount(raw: string) {
    const cleaned = raw.replace(/[,\s]/g, "");
    const n = Math.floor(Number(cleaned));
    // Empty or invalid input keeps the old count rather than resetting to 0.
    if (!skipCommit.current && cleaned !== "" && Number.isFinite(n) && n >= 0) {
      onUpdate({ encounters: n });
    }
    skipCommit.current = false;
    setCountDraft(null);
  }
  const odds = oddsDenominator(hunt);
  const chance = chanceByNow(hunt.encounters, odds);
  const found = hunt.foundAt !== null;
  const paused = !found && !!hunt.pausedAt;
  const methodLabel = [...METHODS, ...GSC_METHODS].find((m) => m.id === hunt.method)?.label;

  const pickerRef = useRef<HTMLDialogElement>(null);
  const { settings } = useSettings();
  const canPickSprite = settings.overrideSprites && hunt.dexNumber !== null;
  const sprite = hunt.dexNumber ? (
    <ShinySprite
      dexNumber={hunt.dexNumber}
      gameId={hunt.gameId}
      // Overrides only apply while the setting is on; turning it off restores the defaults.
      spriteStyle={settings.overrideSprites ? hunt.spriteStyle : undefined}
      size={128}
      loading={eager ? "eager" : "lazy"}
      alt={`Shiny ${hunt.pokemon}`}
      className={`drop-shadow-[0_6px_12px_rgba(0,0,0,0.25)] transition-transform duration-300 group-hover:scale-105 ${
        paused ? "opacity-50 grayscale" : ""
      }`}
    />
  ) : (
    <span className="text-6xl">✨</span>
  );

  // Soft spotlight behind the sprite; gold once the shiny is found.
  const heroClass = `group relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl ${
    found
      ? "bg-[radial-gradient(circle_at_center,_rgba(251,191,36,0.45),_rgba(251,191,36,0.08)_60%,_transparent_75%)] bg-amber-100/60 dark:bg-amber-900/20"
      : "bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.9),_transparent_70%)] bg-zinc-100 dark:bg-[radial-gradient(circle_at_center,_rgba(63,63,70,0.6),_transparent_70%)] dark:bg-zinc-900"
  }`;

  const badge = (found || paused) && (
    <span
      className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
        found
          ? "bg-amber-400 text-amber-950"
          : "bg-zinc-300 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200"
      }`}
    >
      {found ? "✨ Found" : "Paused"}
    </span>
  );

  const bump = (delta: number) =>
    onUpdate({ encounters: Math.max(0, hunt.encounters + delta) });

  return (
    <article
      className={`flex flex-col gap-3 rounded-2xl border p-4 ${
        found
          ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30"
          : paused
          ? "border-dashed border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900/40"
          : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
      }`}
    >
      <header className="flex flex-col items-center gap-3">
        {canPickSprite ? (
          <button
            onClick={() => pickerRef.current?.showModal()}
            title="Change picture"
            aria-label={`Change ${hunt.pokemon} picture`}
            className={`${heroClass} ring-amber-500 transition hover:ring-2`}
          >
            {badge}
            {sprite}
          </button>
        ) : (
          <div className={heroClass}>
            {badge}
            {sprite}
          </div>
        )}
        {canPickSprite && (
          <SpritePicker
            dialogRef={pickerRef}
            dexNumber={hunt.dexNumber!}
            gameId={hunt.gameId}
            pokemon={hunt.pokemon}
            value={hunt.spriteStyle}
            onChange={(spriteStyle) => onUpdate({ spriteStyle })}
          />
        )}
        <div className="w-full min-w-0 text-center">
          <h3 className="truncate text-xl font-bold capitalize">{hunt.pokemon}</h3>
          <p className="truncate text-xs text-zinc-500">
            <GameName gameId={hunt.gameId} /> · {methodLabel}
            {hunt.shinyCharm && (
              <>
                {" · "}
                <Image
                  src={SHINY_CHARM_SPRITE}
                  alt="Shiny Charm"
                  title="Shiny Charm"
                  width={32}
                  height={32}
                  style={{ width: 32, height: 32 }}
                  className="inline-block align-middle"
                  unoptimized
                />
              </>
            )}
          </p>
        </div>
      </header>

      <div className="flex items-end justify-between">
        <div>
          {countDraft === null ? (
            <button
              onClick={() => setCountDraft(String(hunt.encounters))}
              disabled={paused}
              title={paused ? "Resume the hunt to edit" : "Click to edit"}
              className="-mx-1 rounded-md px-1 font-mono text-4xl font-bold tabular-nums enabled:hover:bg-zinc-100 disabled:text-zinc-500 dark:enabled:hover:bg-zinc-900"
            >
              {hunt.encounters.toLocaleString()}
            </button>
          ) : (
            <input
              autoFocus
              inputMode="numeric"
              aria-label="Encounter count"
              value={countDraft}
              onChange={(e) => setCountDraft(e.target.value)}
              onFocus={(e) => e.target.select()}
              onBlur={(e) => commitCount(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") {
                  skipCommit.current = true;
                  e.currentTarget.blur();
                }
              }}
              className="-mx-1 w-40 rounded-md border border-amber-500 bg-transparent px-1 font-mono text-4xl font-bold tabular-nums outline-none"
            />
          )}
          <div className="text-xs text-zinc-500">encounters</div>
        </div>
        <div className="text-right text-sm">
          <div>1 / {odds.toLocaleString()}</div>
          <div className="text-xs text-zinc-500">{formatPercent(chance)} by now</div>
        </div>
      </div>

      {!found && !paused && (
        <div className="flex gap-2">
          <button
            onClick={() => bump(-countStep)}
            className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-500 dark:bg-red-500 dark:text-white dark:hover:bg-red-400"
            aria-label="Decrease count"
          >
            −{countStep}
          </button>
          <button
            onClick={() => bump(countStep)}
            className="flex-[3] rounded-lg bg-green-600 px-4 py-2 font-bold text-white hover:bg-green-500 dark:bg-green-500 dark:text-white dark:hover:bg-green-400"
          >
            +{countStep}
          </button>
          <label className="flex flex-col items-center text-[10px] uppercase tracking-wide text-zinc-500">
            Step
            <input
              type="number"
              min={1}
              value={stepDraft ?? countStep}
              onChange={(e) => {
                setStepDraft(e.target.value);
                const n = Math.floor(Number(e.target.value));
                if (n >= 1) onUpdate({ step: n });
              }}
              onBlur={() => setStepDraft(null)}
              className="w-14 rounded-md border border-zinc-300 bg-transparent px-1 py-0.5 text-center text-sm text-foreground dark:border-zinc-700"
            />
          </label>
        </div>
      )}

      <textarea
        value={hunt.notes}
        onChange={(e) => onUpdate({ notes: e.target.value })}
        placeholder="Notes (route, nature, phases…)"
        rows={2}
        className="w-full resize-none rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-800"
      />

      <footer className="flex items-center justify-between text-xs">
        <span className="text-zinc-500">
          {found
            ? `Found ${new Date(hunt.foundAt!).toLocaleDateString()}`
            : paused
            ? `Paused ${new Date(hunt.pausedAt!).toLocaleDateString()}`
            : `Started ${new Date(hunt.startedAt).toLocaleDateString()}`}
        </span>
        <div className="flex gap-3">
          {!found && (
            <button
              onClick={() => onUpdate({ pausedAt: paused ? null : new Date().toISOString() })}
              className="font-semibold text-zinc-600 hover:underline dark:text-zinc-400"
            >
              {paused ? "Resume" : "Pause"}
            </button>
          )}
          <button
            onClick={() =>
              onUpdate({ foundAt: found ? null : new Date().toISOString(), pausedAt: null })
            }
            className="font-semibold text-amber-600 hover:underline"
          >
            {found ? "Resume hunt" : "Found it!"}
          </button>
          <button
            onClick={() => confirm(`Delete the ${hunt.pokemon} hunt?`) && onRemove()}
            className="text-red-600 hover:underline"
          >
            Delete
          </button>
        </div>
      </footer>
    </article>
  );
}
