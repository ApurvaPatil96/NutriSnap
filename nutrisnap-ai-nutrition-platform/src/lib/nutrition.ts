export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export const CALORIE_GOAL = 2000;
export const PROTEIN_GOAL = 100;
export const CARBS_GOAL = 250;
export const FAT_GOAL = 70;

/** Scale per-100 g values to an arbitrary portion size. */
export function scaleNutrition(base: Macros, grams: number): Macros {
  const factor = Math.max(0, grams) / 100;
  return {
    calories: Math.round(base.calories * factor),
    protein: round1(base.protein * factor),
    carbs: round1(base.carbs * factor),
    fat: round1(base.fat * factor),
  };
}

/** 4 kcal per gram of protein/carbs, 9 kcal per gram of fat. */
export function macroSplit(m: Macros) {
  const total = m.protein * 4 + m.carbs * 4 + m.fat * 9 || 1;
  return {
    protein: Math.round((m.protein * 4 / total) * 100),
    carbs: Math.round((m.carbs * 4 / total) * 100),
    fat: Math.round((m.fat * 9 / total) * 100),
  };
}

export function sumMacros(items: Macros[]): Macros {
  return items.reduce<Macros>(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function round1(value: number) {
  return Math.round(value * 10) / 10;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Local-time day key, e.g. 2026-04-18 */
export function dayKey(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDayLabel(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatTime(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}
