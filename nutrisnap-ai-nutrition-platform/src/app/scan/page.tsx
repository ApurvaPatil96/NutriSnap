"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import MacroCard from "@/components/MacroCard";
import { CATEGORY_LABEL, MEAL_META, MEAL_TYPES, type MealType } from "@/lib/foods";
import { scaleNutrition, macroSplit } from "@/lib/nutrition";
import type {
  Alternative,
  AnalyzeResponse,
  FoodNutrition,
  FoodsResponse,
} from "@/lib/types";

const PORTION_PRESETS = [50, 100, 150, 200, 250, 300];

const STAGES = [
  "Decoding image…",
  "Extracting colour, saturation & texture features…",
  "Matching against the food database…",
  "Calculating nutrition values…",
];

export default function ScanPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [selected, setSelected] = useState<FoodNutrition | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [grams, setGrams] = useState(100);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ id: number; calories: number } | null>(null);
  const [catalogue, setCatalogue] = useState<FoodNutrition[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/foods")
      .then((res) => (res.ok ? (res.json() as Promise<FoodsResponse>) : null))
      .then((data) => {
        if (data?.foods) setCatalogue(data.foods);
      })
      .catch(() => setCatalogue([]));
  }, []);

  const downscale = useCallback(async (source: File) => {
    const bitmapUrl = URL.createObjectURL(source);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Could not read that image."));
        el.src = bitmapUrl;
      });

      const max = 900;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      ctx.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL("image/jpeg", 0.82);
    } finally {
      URL.revokeObjectURL(bitmapUrl);
    }
  }, []);

  const acceptFile = useCallback(
    async (candidate: File | undefined | null) => {
      if (!candidate) return;
      if (!candidate.type.startsWith("image/")) {
        setError("Please choose an image file (JPG, PNG or WEBP).");
        return;
      }
      setError(null);
      setResult(null);
      setSaved(null);
      setFile(candidate);
      try {
        setPreview(await downscale(candidate));
      } catch {
        setError("That image could not be previewed. Please try another file.");
        setPreview(null);
        setFile(null);
      }
    },
    [downscale],
  );

  const analyze = useCallback(async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    setSaved(null);
    setStage(0);

    const timer = window.setInterval(
      () => setStage((s) => Math.min(s + 1, STAGES.length - 1)),
      900,
    );

    try {
      const form = new FormData();
      form.append("image", file);
      const res = await fetch("/api/analyze", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Analysis failed.");

      const payload = data as AnalyzeResponse;
      setResult(payload);
      const nutrition = payload.nutrition;
      if (nutrition) {
        setSelected(nutrition);
        setGrams(nutrition.defaultGrams);
      }
      setConfidence(payload.prediction.confidence);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
    } finally {
      window.clearInterval(timer);
      setBusy(false);
    }
  }, [file]);

  const macros = useMemo(
    () => (selected ? scaleNutrition(selected.per100g, grams) : null),
    [selected, grams],
  );

  const split = useMemo(() => (macros ? macroSplit(macros) : null), [macros]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogue.slice(0, 8);
    return catalogue
      .filter((food) => food.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [catalogue, query]);

  const saveToDiary = useCallback(async () => {
    if (!selected || !macros) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          foodKey: selected.key,
          mealType,
          portionGrams: grams,
          confidence: confidence ?? undefined,
          imageDataUrl: preview,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not save the meal.");
      setSaved({ id: data.entry.id, calories: macros.calories });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the meal.");
    } finally {
      setSaving(false);
    }
  }, [selected, macros, mealType, grams, confidence, preview]);

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setSelected(null);
    setConfidence(null);
    setSaved(null);
    setError(null);
    setQuery("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-forest-100/70 to-transparent" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl animate-fade-up">
          <span className="eyebrow">
            <span className="size-1.5 rounded-full bg-forest-500" />
            Food Scanner
          </span>
          <h1 className="mt-5 text-[clamp(2rem,4.5vw,3rem)] font-extrabold leading-tight text-forest-900">
            Upload a photo, get your macros
          </h1>
          <p className="mt-4 text-forest-800/75">
            Drop an image of your meal below. NutriSnap recognises the food,
            scores its confidence and estimates calories, protein,
            carbohydrates and fat for the portion you choose.
          </p>
        </div>

        {error ? (
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 animate-pop">
            <span aria-hidden="true">⚠️</span>
            <span>{error}</span>
          </div>
        ) : null}

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          {/* ------------------------------------------------------ uploader */}
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-forest-900">
              1 · Add your food photo
            </h2>
            <p className="mt-1 text-sm text-forest-700/75">
              Drag &amp; drop, browse your files or capture with the camera.
            </p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void acceptFile(e.dataTransfer.files?.[0]);
              }}
              className={`mt-6 grid place-items-center rounded-3xl border-2 border-dashed p-8 text-center transition-all ${
                dragging
                  ? "border-forest-500 bg-forest-50"
                  : "border-forest-200 bg-cream-100/70"
              }`}
            >
              {preview ? (
                <div className="w-full">
                  <div className="relative overflow-hidden rounded-2xl border border-forest-900/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preview}
                      alt="Uploaded food preview"
                      className="mx-auto max-h-80 w-full object-contain bg-forest-950/5"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="truncate text-xs text-forest-700/80">
                      {file?.name} · {(file?.size ? file.size / 1024 : 0).toFixed(0)} KB
                    </p>
                    <div className="flex gap-2">
                      <button type="button" onClick={reset} className="btn-ghost">
                        Remove
                      </button>
                      <button type="button" onClick={() => inputRef.current?.click()} className="btn-ghost">
                        Replace
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid place-items-center">
                  <span className="grid size-16 place-items-center rounded-3xl bg-white text-forest-600 shadow-card">
                    <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 16V4m0 0L8 8m4-4 4 4" />
                      <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                    </svg>
                  </span>
                  <p className="mt-5 font-display text-base font-bold text-forest-900">
                    Drop your food image here
                  </p>
                  <p className="mt-1.5 text-sm text-forest-700/70">
                    JPG, PNG or WEBP · up to 8 MB
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={() => inputRef.current?.click()} className="btn-primary">
                      Choose image
                    </button>
                    <label className="btn-ghost cursor-pointer">
                      Use camera
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => void acceptFile(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void acceptFile(e.target.files?.[0])}
            />

            <button
              type="button"
              onClick={() => void analyze()}
              disabled={!file || busy}
              className="btn-primary mt-6 w-full text-base"
            >
              {busy ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Analysing…
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  Analyze Food
                </>
              )}
            </button>

            {busy ? (
              <div className="mt-5 space-y-2">
                {STAGES.map((label, index) => (
                  <p
                    key={label}
                    className={`flex items-center gap-2 text-xs transition-colors ${
                      index <= stage ? "text-forest-700" : "text-forest-700/35"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        index < stage
                          ? "bg-forest-500"
                          : index === stage
                            ? "animate-pulse bg-emerald-500"
                            : "bg-forest-200"
                      }`}
                    />
                    {label}
                  </p>
                ))}
              </div>
            ) : null}

            <div className="mt-8 border-t border-forest-900/8 pt-6">
              <h3 className="text-sm font-bold text-forest-900">
                Not what you expected? Pick it manually
              </h3>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the reference food database…"
                className="mt-3 w-full rounded-2xl border border-forest-900/10 bg-cream-100/60 px-4 py-3 text-sm outline-none transition focus:border-forest-400 focus:bg-white"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((food) => (
                  <button
                    key={food.key}
                    type="button"
                    onClick={() => {
                      setSelected(food);
                      setConfidence(null);
                      setGrams(food.defaultGrams);
                      setResult(null);
                      setSaved(null);
                    }}
                    className={`chip ${selected?.key === food.key ? "chip-active" : ""}`}
                  >
                    <span aria-hidden="true">{food.emoji}</span>
                    {food.name}
                  </button>
                ))}
                {suggestions.length === 0 ? (
                  <p className="text-xs text-forest-700/60">No matching food in the database.</p>
                ) : null}
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------- results */}
          <section className="space-y-6">
            {!selected && !busy ? (
              <div className="card grid place-items-center p-12 text-center">
                <span className="grid size-16 place-items-center rounded-3xl bg-forest-50 text-3xl">
                  🍽️
                </span>
                <h2 className="mt-5 font-display text-lg font-bold text-forest-900">
                  Your results will appear here
                </h2>
                <p className="mt-2 max-w-sm text-sm text-forest-700/75">
                  Upload a photo and press <strong>Analyze Food</strong> to see
                  the recognised dish, its confidence score and the estimated
                  nutrition values.
                </p>
              </div>
            ) : null}

            {selected ? (
              <>
                <div className="card relative overflow-hidden p-6 animate-pop sm:p-7">
                  <span className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-emerald-100/60 blur-2xl" aria-hidden="true" />
                  <div className="relative flex flex-wrap items-center gap-5">
                    <span className="grid size-20 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-forest-600 to-emerald-500 text-4xl shadow-soft">
                      {selected.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-forest-500">
                        {confidence !== null ? "AI prediction" : "Selected from database"}
                      </p>
                      <h2 className="mt-1 truncate font-display text-2xl font-extrabold text-forest-900">
                        {selected.name}
                      </h2>
                      <p className="mt-1 text-sm text-forest-700/75">
                        {CATEGORY_LABEL[selected.category as keyof typeof CATEGORY_LABEL] ??
                          selected.category}{" "}
                        · {Math.round(selected.per100g.calories)} kcal / 100 g
                      </p>

                      {confidence !== null ? (
                        <div className="mt-4 max-w-sm">
                          <div className="flex items-center justify-between text-xs font-semibold text-forest-700">
                            <span>Confidence score</span>
                            <span className="tabular-nums">
                              {Math.round(confidence * 100)}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-forest-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-forest-600 via-emerald-500 to-lime-400 transition-[width] duration-700"
                              style={{ width: `${Math.round(confidence * 100)}%` }}
                            />
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {result?.alternatives?.length ? (
                    <div className="relative mt-6 border-t border-forest-900/8 pt-5">
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-forest-600">
                        Other possible matches
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {result.alternatives.map((alt: Alternative) => (
                          <button
                            key={alt.key}
                            type="button"
                            onClick={() => {
                              setSelected(alt);
                              setConfidence(alt.confidence);
                              setGrams(alt.defaultGrams);
                              setSaved(null);
                            }}
                            className="chip"
                          >
                            <span aria-hidden="true">{alt.emoji}</span>
                            {alt.name}
                            <span className="text-forest-500">{Math.round(alt.confidence * 100)}%</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {result?.imageInfo ? (
                    <div className="relative mt-5 flex flex-wrap items-center gap-3 text-xs text-forest-700/70">
                      <span className="font-semibold text-forest-700">Detected palette</span>
                      {result.imageInfo.dominantColors.map((hex) => (
                        <span
                          key={hex}
                          className="size-6 rounded-full ring-2 ring-white"
                          style={{ background: hex, boxShadow: "0 2px 8px rgba(12,42,29,0.25)" }}
                          title={hex}
                        />
                      ))}
                      <span className="ml-auto">
                        {result.imageInfo.width}×{result.imageInfo.height}px · texture{" "}
                        {result.imageInfo.texture.toFixed(2)}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div className="card p-6 sm:p-7">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-forest-900">
                        2 · Choose your portion size
                      </h3>
                      <p className="mt-1 text-sm text-forest-700/75">
                        Nutrition updates automatically.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={5000}
                        value={grams}
                        onChange={(e) =>
                          setGrams(Math.min(5000, Math.max(1, Number(e.target.value) || 1)))
                        }
                        className="w-24 rounded-2xl border border-forest-900/10 bg-cream-100/60 px-3 py-2 text-center font-display text-lg font-bold text-forest-900 outline-none focus:border-forest-400"
                      />
                      <span className="text-sm font-semibold text-forest-600">grams</span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min={10}
                    max={600}
                    step={5}
                    value={Math.min(600, grams)}
                    onChange={(e) => setGrams(Number(e.target.value))}
                    className="mt-5 w-full"
                    aria-label="Portion size in grams"
                  />

                  <div className="mt-4 flex flex-wrap gap-2">
                    {PORTION_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setGrams(preset)}
                        className={`chip ${grams === preset ? "chip-active" : ""}`}
                      >
                        {preset} g
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setGrams(selected.defaultGrams)}
                      className={`chip ${grams === selected.defaultGrams ? "chip-active" : ""}`}
                    >
                      Typical serving · {selected.defaultGrams} g
                    </button>
                  </div>
                </div>

                {macros ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <MacroCard
                      label="Calories"
                      value={macros.calories.toLocaleString()}
                      unit="kcal"
                      emoji="🔥"
                      hint={`${Math.round(selected.per100g.calories)} kcal per 100 g`}
                      accent="linear-gradient(90deg,#f59e0b,#fbbf24)"
                      soft="#fef3c7"
                    />
                    <MacroCard
                      label="Protein"
                      value={macros.protein}
                      unit="g"
                      emoji="💪"
                      hint={split ? `${split.protein}% of energy` : undefined}
                      accent="linear-gradient(90deg,#2f8a5b,#34d399)"
                      soft="#dcfce7"
                    />
                    <MacroCard
                      label="Carbohydrates"
                      value={macros.carbs}
                      unit="g"
                      emoji="🌾"
                      hint={split ? `${split.carbs}% of energy` : undefined}
                      accent="linear-gradient(90deg,#10b981,#a3e635)"
                      soft="#d9f99d"
                    />
                    <MacroCard
                      label="Fats"
                      value={macros.fat}
                      unit="g"
                      emoji="🥑"
                      hint={split ? `${split.fat}% of energy` : undefined}
                      accent="linear-gradient(90deg,#0f766e,#14b8a6)"
                      soft="#ccfbf1"
                    />
                  </div>
                ) : null}

                <div className="card p-6 sm:p-7">
                  <h3 className="font-display text-lg font-bold text-forest-900">
                    3 · Save to your food diary
                  </h3>
                  <p className="mt-1 text-sm text-forest-700/75">
                    Pick the meal slot for {selected.name} ({grams} g).
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {MEAL_TYPES.map((meal) => (
                      <button
                        key={meal}
                        type="button"
                        onClick={() => setMealType(meal)}
                        className={`rounded-2xl border px-3 py-4 text-left transition-all ${
                          mealType === meal
                            ? "border-forest-600 bg-forest-700 text-white shadow-soft"
                            : "border-forest-900/10 bg-cream-100/50 text-forest-800 hover:border-forest-300"
                        }`}
                      >
                        <span className="text-xl" aria-hidden="true">
                          {MEAL_META[meal].emoji}
                        </span>
                        <span className="mt-2 block text-sm font-bold">{MEAL_META[meal].label}</span>
                      </button>
                    ))}
                  </div>

                  {saved ? (
                    <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 animate-pop">
                      <p className="flex items-center gap-2 font-display text-base font-bold text-emerald-900">
                        <span aria-hidden="true">✅</span> Saved to your diary
                      </p>
                      <p className="mt-1 text-sm text-emerald-800/80">
                        {macros?.calories ?? 0} kcal added to {MEAL_META[mealType].label.toLowerCase()}.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link href="/diary" className="btn-ghost">
                          View food diary
                        </Link>
                        <Link href="/dashboard" className="btn-ghost">
                          Open dashboard
                        </Link>
                        <button type="button" onClick={reset} className="btn-ghost">
                          Analyze another photo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => void saveToDiary()}
                        disabled={saving}
                        className="btn-primary"
                      >
                        {saving ? (
                          <>
                            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            Saving…
                          </>
                        ) : (
                          <>
                            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 4h11l3 3v13H5z" />
                              <path d="M8 4v6h8V4M8 20v-6h8v6" />
                            </svg>
                            Save meal · {macros?.calories ?? 0} kcal
                          </>
                        )}
                      </button>
                      <button type="button" onClick={reset} className="btn-ghost">
                        Start over
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
