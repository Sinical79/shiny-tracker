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
  /** Use "eager" for images visible on page load (e.g. the LCP image). */
  loading?: "eager" | "lazy";
  /** Shrink to fit a narrower container instead of always rendering at `size`. */
  fluid?: boolean;
}

/** Square at up to `size`px, shrinking with its container (height auto keeps Next happy). */
export const fluidSpriteStyle = (size: number) =>
  ({ width: "100%", height: "auto", maxWidth: size, aspectRatio: "1 / 1" }) as const;

/** A Pokémon's shiny sprite for a game, falling back to the static one if that game's is missing. */
export default function ShinySprite({
  dexNumber,
  gameId,
  spriteStyle,
  size,
  alt,
  className = "",
  loading = "lazy",
  fluid = false,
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
      loading={loading}
      onError={() => setFailedSrc(src)}
      // Pin both dimensions so CSS never changes just one of them (Next warns about that).
      style={fluid ? fluidSpriteStyle(size) : { width: size, height: size }}
      className={`shrink-0 object-contain ${pixelated ? "[image-rendering:pixelated]" : ""} ${className}`}
      unoptimized
    />
  );
}
