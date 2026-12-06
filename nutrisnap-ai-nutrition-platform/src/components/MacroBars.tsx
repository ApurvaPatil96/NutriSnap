"use client";

import { useEffect, useState } from "react";

export interface MacroBarItem {
  label: string;
  value: number;
  goal: number;
  unit: string;
  color: string;
  emoji: string;
}

/** Horizontal animated bars: today's macros against the daily goals. */
export default function MacroBars({ items }: { items: MacroBarItem[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="space-y-5">
      {items.map((item) => {
        const pct = item.goal > 0 ? Math.min(100, (item.value / item.goal) * 100) : 0;
        return (
          <div key={item.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-forest-900">
                <span aria-hidden="true">{item.emoji}</span>
                {item.label}
              </span>
              <span className="text-sm tabular-nums text-forest-700">
                <strong className="font-semibold text-forest-900">
                  {Math.round(item.value * 10) / 10}
                  {item.unit}
                </strong>
                <span className="text-forest-700/50"> / {item.goal}{item.unit}</span>
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-forest-900/6">
              <div
                className="h-full rounded-full transition-[width] duration-1000 ease-out"
                style={{
                  width: mounted ? `${pct}%` : "0%",
                  background: item.color,
                  boxShadow: `0 6px 16px -8px ${item.color}`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Stacked horizontal bar showing the calorie split between macros. */
export function MacroSplitBar({
  protein,
  carbs,
  fat,
}: {
  protein: number;
  carbs: number;
  fat: number;
}) {
  const total = protein + carbs + fat || 1;
  const segments = [
    { label: "Protein", value: protein, color: "#2f8a5b" },
    { label: "Carbs", value: carbs, color: "#10b981" },
    { label: "Fat", value: fat, color: "#a3e635" },
  ];

  return (
    <div>
      <div className="flex h-4 w-full overflow-hidden rounded-full bg-forest-900/6">
        {segments.map((s) => (
          <div
            key={s.label}
            className="h-full transition-[width] duration-700 ease-out"
            style={{
              width: `${(s.value / total) * 100}%`,
              background: s.color,
            }}
            title={`${s.label} ${Math.round((s.value / total) * 100)}%`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {segments.map((s) => (
          <span
            key={s.label}
            className="flex items-center gap-2 text-xs font-medium text-forest-700"
          >
            <span
              className="size-2.5 rounded-full"
              style={{ background: s.color }}
              aria-hidden="true"
            />
            {s.label} · {Math.round((s.value / total) * 100)}%
          </span>
        ))}
      </div>
    </div>
  );
}
