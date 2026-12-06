import {
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Reference food database.
 * Every row stores the macro-nutrient values per 100 g for one food item.
 * Nutrition results are always calculated from this table.
 */
export const foods = pgTable("foods", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  emoji: text("emoji").notNull(),
  category: text("category").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
  defaultGrams: integer("default_grams").notNull(),
});

/**
 * Food diary entries saved after an analysis (or picked manually).
 */
export const diaryEntries = pgTable("diary_entries", {
  id: serial("id").primaryKey(),
  foodKey: text("food_key").notNull(),
  foodName: text("food_name").notNull(),
  emoji: text("emoji").notNull(),
  category: text("category").notNull(),
  mealType: text("meal_type").notNull(),
  portionGrams: integer("portion_grams").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
  confidence: real("confidence"),
  imageDataUrl: text("image_data_url"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type FoodRow = typeof foods.$inferSelect;
export type DiaryEntryRow = typeof diaryEntries.$inferSelect;
