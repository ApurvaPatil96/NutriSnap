import type { Macros } from "./nutrition";

export interface FoodNutrition {
  key: string;
  name: string;
  emoji: string;
  category: string;
  per100g: Macros;
  defaultGrams: number;
}

export interface Prediction {
  key: string;
  name: string;
  emoji: string;
  category: string;
  confidence: number;
  distance: number;
}

export interface Alternative extends FoodNutrition {
  confidence: number;
}

export interface ImageInfo {
  width: number;
  height: number;
  dominantColors: string[];
  saturation: number;
  brightness: number;
  texture: number;
}

export interface AnalyzeResponse {
  prediction: Prediction;
  nutrition: FoodNutrition | null;
  alternatives: Alternative[];
  imageInfo: ImageInfo;
}

export interface FoodsResponse {
  count: number;
  foods: FoodNutrition[];
}

export interface DiaryEntryDto {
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

export interface DaySummaryDto extends Macros {
  day: string;
  label?: string;
  entries: number;
}

export interface DiaryResponse {
  days: number;
  entries: DiaryEntryDto[];
  summary: DaySummaryDto[];
  totals: DaySummaryDto;
}

export interface MealSummaryDto extends Macros {
  mealType: string;
  label: string;
  emoji: string;
  entries: number;
}

export interface StatsResponse {
  generatedAt: string;
  days: number;
  goal: Macros;
  today: DaySummaryDto;
  averages: Macros;
  week: DaySummaryDto[];
  byMeal: MealSummaryDto[];
  topFoods: { name: string; emoji: string; calories: number; count: number }[];
  streak: number;
  recent: DiaryEntryDto[];
  totalEntries: number;
}
