"use client";

import Image from "next/image";
import { useState } from "react";
import { resolveSpriteStyle, spriteStyleUrl, staticShinySpriteUrl } from "@/lib/pokeapi";

interface Props {
  dexNumber: number;
  gameId?: string;
  /** A sprite style id from SPRITE_STYLES that replaces the game's default. */
  spriteStyle?: string;
  size: number;
  alt: string;
  className?: string;
}

/** A Pokémon's shiny sprite for a game, falling back to the static one if that game's is missing. */
export default function ShinySprite({
  dexNumber,
  gameId,
  spriteStyle,
  size,
  alt,
  className = "",
}: Props) {
  const style = resolveSpriteStyle(dexNumber, gameId, spriteStyle);
  const src = spriteStyleUrl(style, dexNumber);
  // The src that failed to load, so a new Pokémon or game gets a fresh try.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  // The static fallback is pixel art too.
  const pixelated = failed || style.pixelated;

  return (
    <Image
      src={failed ? staticShinySpriteUrl(dexNumber) : src}
      alt={alt}
      width={size}
      height={size}
      onError={() => setFailedSrc(src)}
      className={`object-contain ${pixelated ? "[image-rendering:pixelated]" : ""} ${className}`}
      unoptimized
    />
  );
}
