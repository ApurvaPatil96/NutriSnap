import { NextResponse } from "next/server";
import { listFoodRows } from "@/lib/seed";

export const dynamic = "force-dynamic";

/** GET /api/foods — the reference food database (nutrition per 100 g). */
export async function GET() {
  try {
    const rows = await listFoodRows();
    return NextResponse.json({
      count: rows.length,
      foods: rows.map((row) => ({
        key: row.key,
        name: row.name,
        emoji: row.emoji,
        category: row.category,
        per100g: {
          calories: row.calories,
          protein: row.protein,
          carbs: row.carbs,
          fat: row.fat,
        },
        defaultGrams: row.defaultGrams,
      })),
    });
  } catch (error) {
    console.error("foods list failed", error);
    return NextResponse.json(
      { error: "Could not load the food database." },
      { status: 500 },
    );
  }
}
