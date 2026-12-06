import { NextResponse } from "next/server";
import { fetchEntries, summarizeByDay, lastNDays } from "@/lib/diary";
import {
  CALORIE_GOAL,
  CARBS_GOAL,
  FAT_GOAL,
  PROTEIN_GOAL,
  dayKey,
  formatDayLabel,
} from "@/lib/nutrition";
import { MEAL_META, MEAL_TYPES } from "@/lib/foods";

export const dynamic = "force-dynamic";

/** GET /api/stats?days=7 — everything the dashboard needs in one call. */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const days = Math.min(30, Math.max(1, Number(url.searchParams.get("days")) || 7));
    const entries = await fetchEntries(days);
    const week = summarizeByDay(entries, days);
    const todayKey = dayKey(new Date());

    const today = week[week.length - 1] ?? {
      day: todayKey,
      entries: 0,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    };

    const activeDays = week.filter((d) => d.entries > 0);
    const averages = {
      calories:
        activeDays.reduce((sum, d) => sum + d.calories, 0) / (activeDays.length || 1),
      protein: activeDays.reduce((sum, d) => sum + d.protein, 0) / (activeDays.length || 1),
      carbs: activeDays.reduce((sum, d) => sum + d.carbs, 0) / (activeDays.length || 1),
      fat: activeDays.reduce((sum, d) => sum + d.fat, 0) / (activeDays.length || 1),
    };

    const byMeal = MEAL_TYPES.map((meal) => {
      const mealEntries = entries.filter(
        (entry) => entry.mealType === meal && entry.day === todayKey,
      );
      return {
        mealType: meal,
        label: MEAL_META[meal].label,
        emoji: MEAL_META[meal].emoji,
        entries: mealEntries.length,
        calories: Math.round(mealEntries.reduce((s, e) => s + e.calories, 0)),
        protein: Math.round(mealEntries.reduce((s, e) => s + e.protein, 0) * 10) / 10,
        carbs: Math.round(mealEntries.reduce((s, e) => s + e.carbs, 0) * 10) / 10,
        fat: Math.round(mealEntries.reduce((s, e) => s + e.fat, 0) * 10) / 10,
      };
    });

    const foodMap = new Map<string, { name: string; emoji: string; calories: number; count: number }>();
    for (const entry of entries) {
      const existing = foodMap.get(entry.foodKey);
      if (existing) {
        existing.calories += entry.calories;
        existing.count += 1;
      } else {
        foodMap.set(entry.foodKey, {
          name: entry.foodName,
          emoji: entry.emoji,
          calories: entry.calories,
          count: 1,
        });
      }
    }

    // consecutive days (ending today or yesterday) with at least one entry
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const key = lastNDays(1, new Date(Date.now() - i * 86400000))[0];
      if (entries.some((entry) => entry.day === key)) streak += 1;
      else if (i > 0) break;
    }

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      days,
      goal: {
        calories: CALORIE_GOAL,
        protein: PROTEIN_GOAL,
        carbs: CARBS_GOAL,
        fat: FAT_GOAL,
      },
      today: { ...today, label: "Today" },
      averages: {
        calories: Math.round(averages.calories),
        protein: Math.round(averages.protein * 10) / 10,
        carbs: Math.round(averages.carbs * 10) / 10,
        fat: Math.round(averages.fat * 10) / 10,
      },
      week: week.map((d) => ({ ...d, label: formatDayLabel(d.day) })),
      byMeal,
      topFoods: Array.from(foodMap.values())
        .sort((a, b) => b.calories - a.calories)
        .slice(0, 5),
      streak,
      recent: entries.slice(0, 6),
      totalEntries: entries.length,
    });
  } catch (error) {
    console.error("stats failed", error);
    return NextResponse.json(
      { error: "Could not load your dashboard stats." },
      { status: 500 },
    );
  }
}
