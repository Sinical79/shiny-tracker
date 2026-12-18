"use client";

import Image from "next/image";
import { useState, type RefObject } from "react";
import ShinySprite, { fluidSpriteStyle } from "@/components/ShinySprite";
import { SPRITE_STYLES, normalizeSpriteStyleId, spriteStyleUrl, styleCovers } from "@/lib/pokeapi";

interface Props {
  dialogRef: RefObject<HTMLDialogElement | null>;
  dexNumber: number;
  gameId: string;
  pokemon: string;
  /** The current override, or undefined for the game's default. */
  value: string | undefined;
  onChange: (styleId: string | undefined) => void;
}

/** Pixel size of each sprite preview. */
const TILE_SPRITE = 160;

const tileClass = (selected: boolean) =>
  `flex flex-col items-center gap-2 rounded-xl border p-3 text-center text-xs leading-tight ${
    selected
      ? "border-amber-500 bg-amber-50 font-semibold dark:bg-amber-950/40"
      : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
  }`;

/** A dialog listing every sprite/model available for a Pokémon. */
export default function SpritePicker({
  dialogRef,
  dexNumber,
  gameId,
  pokemon,
  value,
  onChange,
}: Props) {
  // Styles whose image 404'd for this Pokémon, so they're hidden rather than shown broken.
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const styles = SPRITE_STYLES.filter(
    (s) => styleCovers(s, dexNumber) && !missing.has(`${dexNumber}:${s.id}`),
  );

  function choose(styleId: string | undefined) {
    onChange(styleId);
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
      className="m-auto w-[min(64rem,calc(100%-2rem))] rounded-2xl border border-zinc-200 bg-white p-0 text-foreground backdrop:bg-black/50 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="flex flex-col gap-4 p-5">
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-semibold capitalize">{pokemon} picture</h2>
          <button
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="rounded-full px-2 text-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            ×
          </button>
        </header>

        <div className="grid max-h-[80vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 md:grid-cols-3">
          <button onClick={() => choose(undefined)} className={tileClass(value === undefined)}>
            <ShinySprite dexNumber={dexNumber} gameId={gameId} size={TILE_SPRITE} alt="" fluid />
            Game default
          </button>
          {styles.map((s) => (
            <button key={s.id} onClick={() => choose(s.id)} className={tileClass(normalizeSpriteStyleId(value) === s.id)}>
              <Image
                src={spriteStyleUrl(s, dexNumber)}
                alt=""
                width={TILE_SPRITE}
                height={TILE_SPRITE}
                loading="lazy"
                onError={() =>
                  setMissing((prev) => new Set(prev).add(`${dexNumber}:${s.id}`))
                }
                className={`shrink-0 object-contain ${s.pixelated ? "[image-rendering:pixelated]" : ""}`}
                style={fluidSpriteStyle(TILE_SPRITE)}
                unoptimized
              />
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
