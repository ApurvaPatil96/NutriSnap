import { desc, gte } from "drizzle-orm";
import { db } from "@/db";
import { diaryEntries, type DiaryEntryRow } from "@/db/schema";
import { dayKey, sumMacros, type Macros } from "./nutrition";

export interface DiaryEntry {
  id: number;
  foodKey: string;
  foodName: string;
  emoji: string;
  category: string;
  mealType: string;
  portionGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number | null;
  imageDataUrl: string | null;
  createdAt: string;
  day: string;
  time: string;
}

export function serializeEntry(row: DiaryEntryRow): DiaryEntry {
  return {
    id: row.id,
    foodKey: row.foodKey,
    foodName: row.foodName,
    emoji: row.emoji,
    category: row.category,
    mealType: row.mealType,
    portionGrams: row.portionGrams,
    calories: row.calories,
    protein: row.protein,
    carbs: row.carbs,
    fat: row.fat,
    confidence: row.confidence,
    imageDataUrl: row.imageDataUrl,
    createdAt: row.createdAt.toISOString(),
    day: dayKey(row.createdAt),
    time: row.createdAt.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

export function macrosOf(entry: Macros): Macros {
  return {
    calories: entry.calories,
    protein: entry.protein,
    carbs: entry.carbs,
    fat: entry.fat,
  };
}

/** Returns the last `days` calendar days (oldest first) as YYYY-MM-DD keys. */
export function lastNDays(days: number, from = new Date()) {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(from);
    d.setDate(from.getDate() - i);
    keys.push(dayKey(d));
  }
  return keys;
}

export interface DaySummary extends Macros {
  day: string;
  entries: number;
}

export function summarizeByDay(entries: DiaryEntry[], days: number): DaySummary[] {
  const keys = lastNDays(days);
  return keys.map((day) => {
    const dayEntries = entries.filter((entry) => entry.day === day);
    const totals = sumMacros(dayEntries);
    return { day, entries: dayEntries.length, ...totals };
  });
}

export async function fetchEntries(days = 7): Promise<DiaryEntry[]> {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));

  const rows = await db
    .select()
    .from(diaryEntries)
    .where(gte(diaryEntries.createdAt, since))
    .orderBy(desc(diaryEntries.createdAt));

  return rows.map(serializeEntry);
}
