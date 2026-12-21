"use client";

import { useId, useRef, useState } from "react";
import GameName from "@/components/GameName";
import { GAMES, type Game } from "@/lib/types";

interface Props {
  /** Selected game id, or "" when none is chosen. */
  value: string;
  onChange: (gameId: string) => void;
  /** Id of the element that labels this control. */
  labelId: string;
  className?: string;
  /** Games to choose from. Defaults to all of them. */
  games?: Game[];
}

/** Game dropdown. A native <select> can't show several colors within one option. */
export default function GameSelect({
  value,
  onChange,
  labelId,
  className,
  games = GAMES,
}: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const typed = useRef({ text: "", at: 0 });

  function show() {
    setHighlight(Math.max(0, games.findIndex((g) => g.id === value)));
    setOpen(true);
  }

  function pick(index: number) {
    onChange(games[index].id);
    setOpen(false);
  }

  function moveHighlight(next: number) {
    const index = Math.min(games.length - 1, Math.max(0, next));
    setHighlight(index);
    document.getElementById(`${id}-${index}`)?.scrollIntoView({ block: "nearest" });
  }

  /** Jump to the first game with a title starting with what was typed. */
  function typeAhead(key: string, at: number) {
    const text = at - typed.current.at > 700 ? key : typed.current.text + key;
    typed.current = { text, at };
    const match = games.findIndex((g) =>
      g.name.split(" / ").some((n) => n.toLowerCase().startsWith(text.toLowerCase()))
    );
    if (match === -1) return;
    if (open) moveHighlight(match);
    else onChange(games[match].id);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1 && e.key !== " ") {
      e.preventDefault();
      typeAhead(e.key, e.timeStamp);
      return;
    }
    if (!open) {
      // Enter and Space open the list through the button's own click.
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Tab") return;
    e.preventDefault();
    if (e.key === "ArrowDown") moveHighlight(highlight + 1);
    else if (e.key === "ArrowUp") moveHighlight(highlight - 1);
    else if (e.key === "Home") moveHighlight(0);
    else if (e.key === "End") moveHighlight(games.length - 1);
    else if (e.key === "Enter" || e.key === " ") pick(highlight);
    else if (e.key === "Escape") setOpen(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${labelId} ${id}-value`}
        aria-activedescendant={open ? `${id}-${highlight}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className={`flex items-center justify-between gap-2 text-left ${className ?? ""}`}
      >
        <span id={`${id}-value`} className="truncate">
          {value ? <GameName gameId={value} /> : "Choose a game…"}
        </span>
        <span aria-hidden className="text-xs text-zinc-500">
          ▾
        </span>
      </button>
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={labelId}
          // Keep focus on the button so clicking or scrolling the list doesn't close it.
          onMouseDown={(e) => e.preventDefault()}
          className="absolute z-10 mt-1 max-h-80 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {games.map((g, i) => (
            <li
              key={g.id}
              id={`${id}-${i}`}
              // Start with the current game in view when the list opens.
              ref={g.id === value ? scrollIntoList : undefined}
              role="option"
              aria-selected={g.id === value}
              onClick={() => pick(i)}
              onMouseEnter={() => setHighlight(i)}
              className={`cursor-pointer px-3 py-1.5 text-sm ${
                i === highlight ? "bg-zinc-100 dark:bg-zinc-800" : ""
              }`}
            >
              <GameName gameId={g.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function scrollIntoList(el: HTMLLIElement | null) {
  el?.scrollIntoView({ block: "nearest" });
}
