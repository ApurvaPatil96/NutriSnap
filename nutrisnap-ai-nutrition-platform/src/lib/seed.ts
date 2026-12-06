import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { foods, type FoodRow } from "@/db/schema";
import { FOODS } from "./foods";

let seeded = false;

/**
 * Populates the reference food table on first use so nutrition values always
 * come from the database (and stay consistent between API routes).
 */
export async function ensureFoodDatabase() {
  if (seeded) return;
  const existing = await db.select({ id: foods.id }).from(foods).limit(1);
  if (existing.length === 0) {
    await db
      .insert(foods)
      .values(
        FOODS.map((item) => ({
          key: item.key,
          name: item.name,
          emoji: item.emoji,
          category: item.category,
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat,
          defaultGrams: item.defaultGrams,
        })),
      )
      .onConflictDoNothing({ target: foods.key });
  }
  seeded = true;
}

export async function getFoodRows(keys: string[]): Promise<FoodRow[]> {
  if (keys.length === 0) return [];
  await ensureFoodDatabase();
  return db.select().from(foods).where(inArray(foods.key, keys));
}

export async function getFoodRow(key: string): Promise<FoodRow | null> {
  await ensureFoodDatabase();
  const rows = await db.select().from(foods).where(eq(foods.key, key));
  return rows[0] ?? null;
}

export async function listFoodRows(): Promise<FoodRow[]> {
  await ensureFoodDatabase();
  return db.select().from(foods);
}
