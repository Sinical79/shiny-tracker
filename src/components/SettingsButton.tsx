"use client";

import { useRef } from "react";
import { useSettings, type Theme } from "@/lib/settings";
import { useHunts } from "@/lib/storage";
import { GAMES, METHODS, getGame, type Method } from "@/lib/types";

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

const THEMES: { id: Theme; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export default function SettingsButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { settings, updateSettings } = useSettings();
  const { hunts, clearHunts } = useHunts();
  const charmAvailable =
    !settings.defaultGameId || getGame(settings.defaultGameId).generation >= 5;

  function handleClear() {
    if (confirm(`Delete all ${hunts.length} hunts? This can't be undone.`)) {
      clearHunts();
      dialogRef.current?.close();
    }
  }

  return (
    <>
      <button
        onClick={() => dialogRef.current?.showModal()}
        aria-label="Settings"
        title="Settings"
        className="rounded-full p-2 text-zinc-500 transition hover:rotate-45 hover:bg-zinc-200 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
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
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        // Close when clicking the backdrop (the dialog element itself, outside the panel).
        onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-zinc-200 bg-white p-0 text-foreground backdrop:bg-black/50 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex flex-col gap-5 p-5">
          <header className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Settings</h2>
            <button
              onClick={() => dialogRef.current?.close()}
              aria-label="Close settings"
              className="rounded-full px-2 text-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              ×
            </button>
          </header>

          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-medium">Theme</legend>
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => updateSettings({ theme: t.id })}
                  aria-pressed={settings.theme === t.id}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    settings.theme === t.id
                      ? "border-amber-500 bg-amber-500 font-semibold text-black"
                      : "border-zinc-300 dark:border-zinc-700"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="grid gap-1 text-sm font-medium">
            Default Game For New Hunts.
            <select
              className={inputClass}
              value={settings.defaultGameId}
              onChange={(e) => updateSettings({ defaultGameId: e.target.value })}
            >
              <option value="">No default</option>
              {GAMES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm font-medium">
            Default Hunting Method
            <select
              className={inputClass}
              value={settings.defaultMethod}
              onChange={(e) => updateSettings({ defaultMethod: e.target.value as Method | "" })}
            >
              <option value="">No default</option>
              {METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={charmAvailable && settings.defaultShinyCharm}
              disabled={!charmAvailable}
              onChange={(e) => updateSettings({ defaultShinyCharm: e.target.checked })}
            />
            Enable Shiny Charm by Default.
          </label>

          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={settings.overrideSprites}
              onChange={(e) => updateSettings({ overrideSprites: e.target.checked })}
            />
            <span>
              Override Pokémon pictures.
              <span className="block text-xs text-zinc-500">
                Click a hunt&apos;s picture to choose which sprite or model it uses.
              </span>
            </span>
          </label>

          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <button
              onClick={handleClear}
              disabled={hunts.length === 0}
              className="w-full rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40 dark:border-red-900 dark:hover:bg-red-950/40"
            >
              Delete all hunts
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
