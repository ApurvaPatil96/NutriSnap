"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CalorieRing from "@/components/CalorieRing";
import MacroBars, { MacroSplitBar } from "@/components/MacroBars";
import WeekAreaChart from "@/components/WeekAreaChart";
import type { DiaryEntryDto, StatsResponse } from "@/lib/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stats?days=7", { cache: "no-store" });
      const json = (await res.json()) as StatsResponse & { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Could not load the dashboard.");
      setStats(json);
      setRefreshedAt(new Date());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const goal = stats?.goal ?? { calories: 2000, protein: 100, carbs: 250, fat: 70 };

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-forest-100/70 to-transparent" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl animate-fade-up">
            <span className="eyebrow">
              <span className="size-1.5 rounded-full bg-forest-500" />
              Dashboard
            </span>
            <h1 className="mt-5 text-[clamp(2rem,4.5vw,3rem)] font-extrabold leading-tight text-forest-900">
              Your nutrition at a glance
            </h1>
            <p className="mt-4 text-forest-800/75">
              Daily calories, macro split and the weekly trend — refreshed
              automatically every time a meal is added or removed from the
              diary.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {refreshedAt ? (
              <span className="hidden text-xs text-forest-700/60 sm:block">
                Updated {refreshedAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
              </span>
            ) : null}
            <button type="button" onClick={() => void load()} className="btn-ghost" disabled={loading}>
              <svg
                viewBox="0 0 24 24"
                className={`size-4 ${loading ? "animate-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12a9 9 0 1 1-3-6.7" />
                <path d="M21 4v5h-5" />
              </svg>
              Refresh
            </button>
            <Link href="/scan" className="btn-primary">
              Scan a meal
            </Link>
          </div>
        </div>

        {error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        {/* ------------------------------------------------------- KPI row */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loading && !stats ? (
            [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-36 w-full" />)
          ) : (
            <>
              <KpiCard
                label="Total daily calories"
                value={Math.round(stats?.today.calories ?? 0).toLocaleString()}
                unit="kcal"
                emoji="🔥"
                footer={`${Math.round(((stats?.today.calories ?? 0) / goal.calories) * 100)}% of ${goal.calories.toLocaleString()} kcal goal`}
                accent="linear-gradient(135deg,#f59e0b,#fbbf24)"
              />
              <KpiCard
                label="Protein"
                value={stats?.today.protein ?? 0}
                unit="g"
                emoji="💪"
                footer={`${goal.protein} g daily goal`}
                accent="linear-gradient(135deg,#2f8a5b,#34d399)"
              />
              <KpiCard
                label="Carbohydrates"
                value={stats?.today.carbs ?? 0}
                unit="g"
                emoji="🌾"
                footer={`${goal.carbs} g daily goal`}
                accent="linear-gradient(135deg,#10b981,#a3e635)"
              />
              <KpiCard
                label="Fats"
                value={stats?.today.fat ?? 0}
                unit="g"
                emoji="🥑"
                footer={`${goal.fat} g daily goal`}
                accent="linear-gradient(135deg,#0f766e,#14b8a6)"
              />
            </>
          )}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
          {/* ring + macros */}
          <section className="card p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-forest-900">Today</h2>
              <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-700">
                🔥 {stats?.streak ?? 0} day streak
              </span>
            </div>

            <div className="mt-6 flex justify-center">
              <CalorieRing
                value={stats?.today.calories ?? 0}
                goal={goal.calories}
                size={210}
                stroke={15}
              />
            </div>

            <div className="mt-7 border-t border-forest-900/8 pt-6">
              <MacroBars
                items={[
                  {
                    label: "Protein",
                    value: stats?.today.protein ?? 0,
                    goal: goal.protein,
                    unit: "g",
                    color: "#2f8a5b",
                    emoji: "💪",
                  },
                  {
                    label: "Carbs",
                    value: stats?.today.carbs ?? 0,
                    goal: goal.carbs,
                    unit: "g",
                    color: "#10b981",
                    emoji: "🌾",
                  },
                  {
                    label: "Fat",
                    value: stats?.today.fat ?? 0,
                    goal: goal.fat,
                    unit: "g",
                    color: "#84cc16",
                    emoji: "🥑",
                  },
                ]}
              />
            </div>

            <div className="mt-7 border-t border-forest-900/8 pt-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-forest-600">
                Macro split (grams)
              </h3>
              <div className="mt-3">
                <MacroSplitBar
                  protein={stats?.today.protein ?? 0}
                  carbs={stats?.today.carbs ?? 0}
                  fat={stats?.today.fat ?? 0}
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-forest-900/8 pt-6 text-center">
              <div className="rounded-2xl bg-cream-100 px-3 py-4">
                <p className="font-display text-xl font-bold text-forest-900">
                  {stats?.today.entries ?? 0}
                </p>
                <p className="text-xs text-forest-700/70">meals logged today</p>
              </div>
              <div className="rounded-2xl bg-cream-100 px-3 py-4">
                <p className="font-display text-xl font-bold text-forest-900">
                  {Math.round(stats?.averages.calories ?? 0).toLocaleString()}
                </p>
                <p className="text-xs text-forest-700/70">avg kcal / active day</p>
              </div>
            </div>
          </section>

          {/* weekly chart */}
          <section className="card p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-forest-900">
                  Weekly nutrition trend
                </h2>
                <p className="mt-1 text-sm text-forest-700/75">
                  Calories per day for the last 7 days
                </p>
              </div>
              <div className="flex gap-4 text-xs text-forest-700">
                <span className="flex items-center gap-2">
                  <span className="h-1 w-5 rounded-full bg-gradient-to-r from-forest-600 to-emerald-400" />
                  Calories
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-0 w-5 border-t-2 border-dashed border-forest-600/60" />
                  Goal
                </span>
              </div>
            </div>

            <div className="mt-6">
              {loading && !stats ? (
                <div className="skeleton h-64 w-full" />
              ) : (
                <WeekAreaChart
                  data={(stats?.week ?? []).map((day) => ({
                    day: day.day,
                    label: day.label ?? day.day,
                    calories: day.calories,
                  }))}
                  goal={goal.calories}
                />
              )}
            </div>

            <div className="mt-6 grid gap-3 border-t border-forest-900/8 pt-6 sm:grid-cols-3">
              {[
                { label: "Avg protein", value: stats?.averages.protein ?? 0, unit: "g" },
                { label: "Avg carbs", value: stats?.averages.carbs ?? 0, unit: "g" },
                { label: "Avg fat", value: stats?.averages.fat ?? 0, unit: "g" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-cream-100 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-forest-600">
                    {item.label}
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-forest-900 tabular-nums">
                    {Math.round(item.value * 10) / 10}
                    <span className="ml-1 text-xs font-semibold text-forest-500">{item.unit}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* by meal */}
          <section className="card p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold text-forest-900">Today by meal</h2>
            <ul className="mt-5 space-y-4">
              {(stats?.byMeal ?? []).map((meal) => (
                <li key={meal.mealType} className="flex items-center gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-forest-50 text-lg">
                    {meal.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-bold text-forest-900">{meal.label}</p>
                      <p className="text-sm font-semibold tabular-nums text-forest-700">
                        {meal.calories} kcal
                      </p>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-forest-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-forest-500 to-emerald-400 transition-[width] duration-700"
                        style={{
                          width: `${Math.min(100, (meal.calories / Math.max(goal.calories, 1)) * 100)}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-forest-700/60">
                      {meal.entries} {meal.entries === 1 ? "entry" : "entries"} · P {meal.protein}g ·
                      C {meal.carbs}g · F {meal.fat}g
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* recent entries */}
          <section className="card p-6 sm:p-7 lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-forest-900">Recent entries</h2>
              <Link href="/diary" className="text-sm font-semibold text-forest-600 hover:text-forest-800">
                View diary →
              </Link>
            </div>

            {loading && !stats ? (
              <div className="mt-5 space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton h-16 w-full" />
                ))}
              </div>
            ) : (stats?.recent ?? []).length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-forest-200 bg-cream-100/60 p-8 text-center">
                <p className="text-3xl" aria-hidden="true">
                  📸
                </p>
                <p className="mt-3 text-sm font-semibold text-forest-900">
                  No meals logged yet
                </p>
                <p className="mt-1 text-sm text-forest-700/70">
                  Scan your first photo to start building the dashboard.
                </p>
                <Link href="/scan" className="btn-primary mt-5">
                  Scan a meal
                </Link>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-forest-900/6">
                {(stats?.recent ?? []).map((entry: DiaryEntryDto) => (
                  <li key={entry.id} className="flex items-center gap-4 py-3.5">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-2xl bg-forest-50">
                      {entry.imageDataUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={entry.imageDataUrl}
                          alt={`Photo of ${entry.foodName}`}
                          className="size-full object-cover"
                        />
                      ) : (
                        <span className="grid size-full place-items-center text-xl">
                          {entry.emoji}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-forest-900">
                        {entry.foodName}
                        <span className="ml-2 text-xs font-medium text-forest-700/60">
                          {entry.portionGrams} g
                        </span>
                      </p>
                      <p className="text-xs capitalize text-forest-700/60">
                        {entry.mealType} · {entry.day} · {entry.time}
                      </p>
                    </div>
                    <div className="hidden gap-3 text-xs text-forest-700 sm:flex">
                      <span>
                        P <strong className="text-forest-900">{entry.protein}g</strong>
                      </span>
                      <span>
                        C <strong className="text-forest-900">{entry.carbs}g</strong>
                      </span>
                      <span>
                        F <strong className="text-forest-900">{entry.fat}g</strong>
                      </span>
                    </div>
                    <span className="w-20 shrink-0 text-right font-display text-sm font-bold text-forest-800 tabular-nums">
                      {entry.calories} kcal
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* top foods */}
        {(stats?.topFoods ?? []).length > 0 ? (
          <section className="card mt-6 p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold text-forest-900">
              Most logged foods (7 days)
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(stats?.topFoods ?? []).map((food, index) => (
                <div
                  key={food.name}
                  className="rounded-2xl border border-forest-900/8 bg-cream-100/60 p-4 transition-transform hover:-translate-y-1"
                >
                  <p className="text-2xl" aria-hidden="true">
                    {food.emoji}
                  </p>
                  <p className="mt-2 truncate text-sm font-bold text-forest-900">
                    {index + 1}. {food.name}
                  </p>
                  <p className="mt-1 text-xs text-forest-700/70">
                    {food.count}× · {Math.round(food.calories)} kcal
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  unit,
  emoji,
  footer,
  accent,
}: {
  label: string;
  value: string | number;
  unit: string;
  emoji: string;
  footer: string;
  accent: string;
}) {
  return (
    <div className="card card-hover relative overflow-hidden p-6">
      <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: accent }} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-forest-600">
          {label}
        </p>
        <span className="grid size-10 place-items-center rounded-2xl bg-cream-100 text-lg" aria-hidden="true">
          {emoji}
        </span>
      </div>
      <p className="mt-3 font-display text-4xl font-extrabold tabular-nums text-forest-900">
        {value}
        <span className="ml-1.5 text-sm font-semibold text-forest-500">{unit}</span>
      </p>
      <p className="mt-2 text-xs text-forest-700/70">{footer}</p>
    </div>
  );
}
