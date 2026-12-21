"use client";

import { useId, useState, type ReactNode } from "react";

interface Props {
  hunts: ReactNode;
  catchCalculator: ReactNode;
}

/** The page's main tabs. Hidden tabs stay mounted so half-filled forms aren't lost. */
export default function HomeTabs({ hunts, catchCalculator }: Props) {
  const id = useId();
  const [selected, setSelected] = useState(0);
  const tabs = [
    { label: "Hunts", content: hunts },
    { label: "Catch calculator", content: catchCalculator },
  ];

  function handleKeyDown(e: React.KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (selected + step + tabs.length) % tabs.length;
    setSelected(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label="Sections"
        onKeyDown={handleKeyDown}
        className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800"
      >
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === selected}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-semibold ${
              i === selected
                ? "border-amber-500"
                : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div
          key={tab.label}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={i !== selected}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
