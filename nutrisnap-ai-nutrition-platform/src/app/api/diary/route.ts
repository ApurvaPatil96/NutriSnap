import { NextResponse } from "next/server";
import { db } from "@/db";
import { diaryEntries } from "@/db/schema";
import { desc } from "drizzle-orm";
import { fetchEntries, serializeEntry, summarizeByDay } from "@/lib/diary";
import { getFoodRow } from "@/lib/seed";
import { scaleNutrition } from "@/lib/nutrition";
import { MEAL_TYPES } from "@/lib/foods";

export const dynamic = "force-dynamic";

/**
 * GET /api/diary?days=7
 * Returns the diary entries of the last N days plus per-day totals.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const days = Math.min(30, Math.max(1, Number(url.searchParams.get("days")) || 7));
    const entries = await fetchEntries(days);
    return NextResponse.json({
      days,
      entries,
      summary: summarizeByDay(entries, days),
      totals: summarizeByDay(entries, 1)[0],
    });
  } catch (error) {
    console.error("diary list failed", error);
    return NextResponse.json(
      { error: "Could not load your food diary." },
      { status: 500 },
    );
  }
}

/**
 * POST /api/diary
 * Body: { foodKey, mealType, portionGrams, confidence?, imageDataUrl? }
 * Nutrition is recalculated server side from the reference food database.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const foodKey = String(body.foodKey ?? "").trim();
    const mealType = String(body.mealType ?? "snack").trim();
    const portionGrams = Math.round(Number(body.portionGrams));
    const confidence =
      body.confidence === undefined || body.confidence === null
        ? null
        : Number(body.confidence);
    const imageDataUrl =
      typeof body.imageDataUrl === "string" &&
      body.imageDataUrl.startsWith("data:image/")
        ? body.imageDataUrl
        : null;

    if (!foodKey) {
      return NextResponse.json({ error: "foodKey is required." }, { status: 400 });
    }
    if (!MEAL_TYPES.includes(mealType as (typeof MEAL_TYPES)[number])) {
      return NextResponse.json({ error: "Unknown meal type." }, { status: 400 });
    }
    if (!Number.isFinite(portionGrams) || portionGrams < 1 || portionGrams > 5000) {
      return NextResponse.json(
        { error: "Portion size must be between 1 g and 5000 g." },
        { status: 400 },
      );
    }

    const food = await getFoodRow(foodKey);
    if (!food) {
      return NextResponse.json(
        { error: "That food is not in the reference database." },
        { status: 404 },
      );
    }

    const macros = scaleNutrition(
      {
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
      },
      portionGrams,
    );

    const [inserted] = await db
      .insert(diaryEntries)
      .values({
        foodKey: food.key,
        foodName: food.name,
        emoji: food.emoji,
        category: food.category,
        mealType,
        portionGrams,
        calories: macros.calories,
        protein: macros.protein,
        carbs: macros.carbs,
        fat: macros.fat,
        confidence: confidence === null || !Number.isFinite(confidence) ? null : confidence,
        imageDataUrl,
      })
      .returning();

    const recent = await db
      .select()
      .from(diaryEntries)
      .orderBy(desc(diaryEntries.createdAt));

    const entries = recent.map(serializeEntry);
    const totals = entries
      .filter((entry) => entry.day === serializeEntry(inserted).day)
      .reduce(
        (acc, entry) => ({
          calories: acc.calories + entry.calories,
          protein: acc.protein + entry.protein,
          carbs: acc.carbs + entry.carbs,
          fat: acc.fat + entry.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      );

    return NextResponse.json({ entry: serializeEntry(inserted), totals }, { status: 201 });
  } catch (error) {
    console.error("diary save failed", error);
    return NextResponse.json(
      { error: "Could not save the meal." },
      { status: 500 },
    );
  }
}
