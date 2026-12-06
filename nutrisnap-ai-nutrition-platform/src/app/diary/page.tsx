"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MacroBars from "@/components/MacroBars";
import CalorieRing from "@/components/CalorieRing";
import { MEAL_META, MEAL_TYPES } from "@/lib/foods";
import { CALORIE_GOAL, CARBS_GOAL, FAT_GOAL, PROTEIN_GOAL, formatDayLabel, sumMacros } from "@/lib/nutrition";
import type { DiaryEntryDto, DiaryResponse } from "@/lib/types";

export default function DiaryPage() {
  const [data, setData] = useState<DiaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/diary?days=7", { cache: "no-store" });
      const json = (await res.json()) as DiaryResponse & { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Could not load the diary.");
      setData(json);
      setSelectedDay((current) => current ?? json.summary[json.summary.length - 1]?.day ?? null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the diary.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const entries = data?.entries ?? [];
  const dayEntries = useMemo(
    () => entries.filter((entry) => entry.day === selectedDay),
    [entries, selectedDay],
  );
  const totals = useMemo(() => sumMacros(dayEntries), [dayEntries]);

  const grouped = useMemo(
    () =>
      MEAL_TYPES.map((meal) => ({
        meal,
        items: dayEntries.filter((entry) => entry.mealType === meal),
      })),
    [dayEntries],
  );

  const remove = async (id: number) => {
    setPendingDelete(null);
    try {
      const res = await fetch(`/api/diary/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json?.error ?? "Could not delete the entry.");
      }
      setData((current) =>
        current
          ? {
              ...current,
              entries: current.entries.filter((entry) => entry.id !== id),
            }
          : current,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the entry.");
    }
  };

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-forest-100/70 to-transparent" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl animate-fade-up">
            <span className="eyebrow">
              <span className="size-1.5 rounded-full bg-forest-500" />
              Food Diary
            </span>
            <h1 className="mt-5 text-[clamp(2rem,4.5vw,3rem)] font-extrabold leading-tight text-forest-900">
              Everything you ate, in one place
            </h1>
            <p className="mt-4 text-forest-800/75">
              Saved meals are grouped by breakfast, lunch, dinner and snacks.
              Delete anything you logged by mistake — totals update instantly.
            </p>
          </div>
          <Link href="/scan" className="btn-primary">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add a meal
          </Link>
        </div>

        {error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        {/* day selector */}
        <div className="mt-9 flex gap-2 overflow-x-auto pb-2">
          {(data?.summary ?? []).map((day) => (
            <button
              key={day.day}
              type="button"
              onClick={() => setSelectedDay(day.day)}
              className={`chip shrink-0 ${selectedDay === day.day ? "chip-active" : ""}`}
            >
              <span className={day.entries > 0 ? "text-emerald-500" : "text-forest-300"}>
                ●
              </span>
              {formatDayLabel(day.day)}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
          <section className="space-y-8">
            {loading ? (
              <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton h-28 w-full" />
                ))}
              </div>
            ) : dayEntries.length === 0 ? (
              <div className="card grid place-items-center p-14 text-center">
                <span className="grid size-16 place-items-center rounded-3xl bg-forest-50 text-3xl">
                  🍽️
                </span>
                <h2 className="mt-5 font-display text-lg font-bold text-forest-900">
                  Nothing logged for this day
                </h2>
                <p className="mt-2 max-w-sm text-sm text-forest-700/75">
                  Scan a photo of your next meal and save it here — NutriSnap
                  will keep your daily totals up to date.
                </p>
                <Link href="/scan" className="btn-primary mt-6">
                  Scan a meal
                </Link>
              </div>
            ) : (
              grouped.map(({ meal, items }) =>
                items.length === 0 ? null : (
                  <div key={meal}>
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-2xl bg-forest-100 text-lg">
                        {MEAL_META[meal].emoji}
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-bold text-forest-900">
                          {MEAL_META[meal].label}
                        </h2>
                        <p className="text-xs text-forest-700/70">
                          {items.length} {items.length === 1 ? "entry" : "entries"} ·{" "}
                          {Math.round(sumMacros(items).calories)} kcal
                        </p>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-3">
                      {items.map((entry: DiaryEntryDto) => (
                        <li
                          key={entry.id}
                          className="card card-hover flex flex-wrap items-center gap-4 p-4 animate-fade-up"
                        >
                          <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-forest-50">
                            {entry.imageDataUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={entry.imageDataUrl}
                                alt={`Photo of ${entry.foodName}`}
                                className="size-full object-cover"
                              />
                            ) : (
                              <span className="grid size-full place-items-center text-2xl">
                                {entry.emoji}
                              </span>
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-2 font-display text-base font-bold text-forest-900">
                              <span aria-hidden="true">{entry.emoji}</span>
                              {entry.foodName}
                              {entry.confidence !== null ? (
                                <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-600">
                                  {Math.round(entry.confidence * 100)}% AI
                                </span>
                              ) : null}
                            </p>
                            <p className="mt-0.5 text-xs text-forest-700/70">
                              {entry.portionGrams} g · logged at {entry.time}
                            </p>
                          </div>

                          <div className="grid grid-cols-4 gap-3 text-center">
                            {[
                              { v: entry.calories, l: "kcal" },
                              { v: entry.protein, l: "Protein" },
                              { v: entry.carbs, l: "Carbs" },
                              { v: entry.fat, l: "Fat" },
                            ].map((m) => (
                              <div key={m.l} className="rounded-xl bg-cream-100 px-2 py-1.5">
                                <p className="font-display text-sm font-bold text-forest-800 tabular-nums">
                                  {m.v}
                                </p>
                                <p className="text-[10px] uppercase tracking-wide text-forest-700/60">
                                  {m.l}
                                </p>
                              </div>
                            ))}
                          </div>

                          {pendingDelete === entry.id ? (
                            <div className="flex w-full items-center justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm">
                              <span className="text-red-800">Delete this entry?</span>
                              <span className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPendingDelete(null)}
                                  className="btn-ghost"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void remove(entry.id)}
                                  className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700"
                                >
                                  Delete
                                </button>
                              </span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDelete(entry.id)}
                              aria-label={`Delete ${entry.foodName}`}
                              className="grid size-10 shrink-0 place-items-center rounded-xl border border-forest-900/10 text-forest-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            >
                              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
                              </svg>
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ),
              )
            )}
          </section>

          {/* ------------------------------------------------ daily totals */}
          <aside className="lg:sticky lg:top-24">
            <div className="card p-6 sm:p-7">
              <h2 className="font-display text-lg font-bold text-forest-900">
                Daily nutrition totals
              </h2>
              <p className="mt-1 text-sm text-forest-700/75">
                {selectedDay ? formatDayLabel(selectedDay) : "Today"} · {dayEntries.length}{" "}
                {dayEntries.length === 1 ? "meal" : "meals"}
              </p>

              <div className="mt-6 flex justify-center">
                <CalorieRing
                  value={totals.calories}
                  goal={CALORIE_GOAL}
                  size={200}
                  stroke={14}
                />
              </div>

              <p className="mt-5 text-center text-sm text-forest-700">
                {totals.calories >= CALORIE_GOAL
                  ? `You are ${Math.round(totals.calories - CALORIE_GOAL)} kcal over your goal.`
                  : `${Math.round(CALORIE_GOAL - totals.calories).toLocaleString()} kcal remaining today.`}
              </p>

              <div className="mt-7 border-t border-forest-900/8 pt-6">
                <MacroBars
                  items={[
                    {
                      label: "Protein",
                      value: totals.protein,
                      goal: PROTEIN_GOAL,
                      unit: "g",
                      color: "#2f8a5b",
                      emoji: "💪",
                    },
                    {
                      label: "Carbohydrates",
                      value: totals.carbs,
                      goal: CARBS_GOAL,
                      unit: "g",
                      color: "#10b981",
                      emoji: "🌾",
                    },
                    {
                      label: "Fats",
                      value: totals.fat,
                      goal: FAT_GOAL,
                      unit: "g",
                      color: "#84cc16",
                      emoji: "🥑",
                    },
                  ]}
                />
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3 border-t border-forest-900/8 pt-6">
                <Link href="/dashboard" className="btn-ghost w-full">
                  Dashboard
                </Link>
                <Link href="/scan" className="btn-primary w-full">
                  Add meal
                </Link>
              </div>
            </div>

            <div className="card mt-6 p-6">
              <h3 className="font-display text-base font-bold text-forest-900">
                Last 7 days
              </h3>
              <ul className="mt-4 space-y-3">
                {(data?.summary ?? []).map((day) => (
                  <li key={day.day} className="flex items-center gap-3">
                    <span className="w-20 shrink-0 text-xs text-forest-700/75">
                      {formatDayLabel(day.day).split(",")[0]}
                    </span>
                    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-forest-100">
                      <span
                        className="block h-full rounded-full bg-gradient-to-r from-forest-500 to-emerald-400 transition-[width] duration-700"
                        style={{
                          width: `${Math.min(100, (day.calories / CALORIE_GOAL) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="w-16 shrink-0 text-right text-xs font-semibold tabular-nums text-forest-800">
                      {Math.round(day.calories)} kcal
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
