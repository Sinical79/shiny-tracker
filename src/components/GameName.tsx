import { Fragment } from "react";
import { getGame, type Hunt } from "@/lib/types";

/** Colors by game name, darker in light mode to stay readable. Unlisted names stay gray. */
const GAME_NAME_COLORS: Record<string, string> = {
  Gold: "text-yellow-700 dark:text-yellow-400",
  Silver: "text-slate-500 dark:text-slate-300",
  Crystal: "text-cyan-700 dark:text-cyan-300",
  Ruby: "text-[#a00000] dark:text-[#f23b3b]",
  Sapphire: "text-[#0000a0] dark:text-[#4d7dff]",
  Emerald: "text-[#008000] dark:text-[#00c040]",
  FireRed: "text-[#c2410c] dark:text-[#ff7038]",
  LeafGreen: "text-[#3f7d0a] dark:text-[#7ed321]",
  Diamond: "text-[#3a6ea5] dark:text-[#8fc1f0]",
  Pearl: "text-[#b0457b] dark:text-[#f5a3c7]",
  Platinum: "text-[#6b6a5e] dark:text-[#c9c7b5]",
  HeartGold: "text-[#946300] dark:text-[#e8b020]",
  SoulSilver: "text-[#5f7488] dark:text-[#b4c7d9]",
  Black: "text-[#000000] dark:text-[#8e8e96]",
  White: "text-[#75757d] dark:text-[#ffffff]",
  "Black 2": "text-[#1f2a44] dark:text-[#7f92b8]",
  "White 2": "text-[#8a6a62] dark:text-[#f7e4dc]",
  X: "text-[#025da6] dark:text-[#4da3f0]",
  Y: "text-[#c8102e] dark:text-[#ff5063]",
  "Omega Ruby": "text-[#ab2813] dark:text-[#f5502f]",
  "Alpha Sapphire": "text-[#26649c] dark:text-[#4b9be8]",
  Sun: "text-[#b45309] dark:text-[#ff9d2e]",
  Moon: "text-[#5b3f9e] dark:text-[#a48be8]",
  "Ultra Sun": "text-[#c2360a] dark:text-[#ff7a3d]",
  "Ultra Moon": "text-[#7a2f9e] dark:text-[#c77dee]",
  "Let's Go Pikachu": "text-[#8a6a00] dark:text-[#ffd83d]",
  Eevee: "text-[#8f5a24] dark:text-[#d69a5c]",
  Sword: "text-[#0077a3] dark:text-[#2fc0f0]",
  Shield: "text-[#b5004a] dark:text-[#ff4f8b]",
  "Brilliant Diamond": "text-[#2b7a9b] dark:text-[#6fd0f2]",
  "Shining Pearl": "text-[#a34a86] dark:text-[#f0a0d8]",
  "Legends: Arceus": "text-[#2f6675] dark:text-[#7fc4d6]",
  Scarlet: "text-[#c8200f] dark:text-[#ff5340]",
  Violet: "text-[#7a1fa2] dark:text-[#c06cf0]",
  "Legends: ZA": "text-[#0f7a4a] dark:text-[#35d08a]",
};

/** A game's name with each title in its own color. */
export default function GameName({ gameId }: { gameId: Hunt["gameId"] }) {
  const { name } = getGame(gameId);
  return name.split(" / ").map((part, i) => (
    <Fragment key={part}>
      {i > 0 && " / "}
      <span className={GAME_NAME_COLORS[part] && `font-semibold ${GAME_NAME_COLORS[part]}`}>{part}</span>
    </Fragment>
  ));
}
