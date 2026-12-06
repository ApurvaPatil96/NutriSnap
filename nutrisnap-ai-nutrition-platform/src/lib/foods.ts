/**
 * NutriSnap reference food database.
 *
 * Each entry contains:
 *  - macro nutrients per 100 g (values adapted from USDA FoodData Central)
 *  - the default portion size in grams
 *  - a compact *visual signature* used by the image classifier:
 *      palette    : three dominant colours of a typical photo of that food
 *                   (calibrated into photo colour space by the classifier)
 *      saturation : average HSV saturation of the food (0-100)
 *      brightness : average HSV brightness of the food (0-255)
 *      texture    : average edge energy (0-1), 0 = smooth, 1 = very detailed
 *
 * For the foods that also appear in `src/lib/measured-signatures.json` the
 * classifier prefers the signature averaged from real photographs (see
 * `scripts/build-signatures.mts`); the values below are the fallback for
 * every other food. Both act as the "trained weights" of the lightweight
 * nearest-neighbour classifier in `src/lib/classifier.ts`.
 */

export type FoodCategory =
  | "fruit"
  | "vegetable"
  | "grain"
  | "protein"
  | "dairy"
  | "dish"
  | "dessert"
  | "snack"
  | "beverage";

export type RGB = [number, number, number];

export interface FoodItem {
  key: string;
  name: string;
  emoji: string;
  category: FoodCategory;
  /** kcal per 100 g */
  calories: number;
  /** g per 100 g */
  protein: number;
  carbs: number;
  fat: number;
  defaultGrams: number;
  palette: [RGB, RGB, RGB];
  saturation: number;
  brightness: number;
  texture: number;
}

const f = (
  key: string,
  name: string,
  emoji: string,
  category: FoodCategory,
  calories: number,
  protein: number,
  carbs: number,
  fat: number,
  defaultGrams: number,
  palette: [RGB, RGB, RGB],
  saturation: number,
  brightness: number,
  texture: number,
): FoodItem => ({
  key,
  name,
  emoji,
  category,
  calories,
  protein,
  carbs,
  fat,
  defaultGrams,
  palette,
  saturation,
  brightness,
  texture,
});

export const FOODS: FoodItem[] = [
  // ---------------------------------------------------------------- fruits
  f("banana", "Banana", "🍌", "fruit", 89, 1.1, 22.8, 0.3, 118,
    [[236, 206, 84], [214, 174, 62], [246, 228, 156]], 58, 202, 0.24),
  f("apple", "Apple", "🍎", "fruit", 52, 0.3, 13.8, 0.2, 182,
    [[204, 44, 54], [228, 62, 72], [222, 194, 128]], 62, 128, 0.28),
  f("green-apple", "Green Apple", "🍏", "fruit", 52, 0.3, 13.6, 0.2, 182,
    [[158, 196, 62], [186, 214, 96], [120, 168, 52]], 55, 172, 0.28),
  f("orange", "Orange", "🍊", "fruit", 47, 0.9, 11.8, 0.1, 131,
    [[246, 150, 38], [250, 180, 70], [232, 122, 32]], 76, 176, 0.34),
  f("watermelon", "Watermelon", "🍉", "fruit", 30, 0.6, 7.6, 0.2, 152,
    [[228, 58, 70], [238, 88, 88], [118, 176, 78]], 68, 148, 0.3),
  f("grapes", "Grapes", "🍇", "fruit", 69, 0.7, 18.1, 0.2, 92,
    [[92, 42, 112], [120, 62, 142], [152, 92, 164]], 52, 96, 0.4),
  f("strawberry", "Strawberry", "🍓", "fruit", 32, 0.7, 7.7, 0.3, 144,
    [[222, 42, 62], [240, 72, 84], [84, 150, 62]], 74, 138, 0.42),
  f("pineapple", "Pineapple", "🍍", "fruit", 50, 0.5, 13.1, 0.1, 165,
    [[248, 200, 58], [238, 172, 42], [126, 162, 62]], 70, 186, 0.62),
  f("mango", "Mango", "🥭", "fruit", 60, 0.8, 15.0, 0.4, 165,
    [[250, 172, 42], [244, 122, 62], [242, 212, 96]], 78, 176, 0.26),
  f("avocado", "Avocado", "🥑", "fruit", 160, 2.0, 8.5, 14.7, 150,
    [[122, 172, 70], [92, 142, 60], [202, 184, 126]], 52, 132, 0.36),
  f("pomegranate", "Pomegranate", "🍎", "fruit", 83, 1.7, 18.7, 1.2, 87,
    [[196, 30, 56], [222, 48, 74], [240, 190, 190]], 72, 108, 0.66),

  // ------------------------------------------------------------ vegetables
  f("broccoli", "Broccoli", "🥦", "vegetable", 34, 2.8, 6.6, 0.4, 91,
    [[58, 128, 58], [80, 152, 70], [40, 100, 50]], 52, 104, 0.72),
  f("carrot", "Carrot", "🥕", "vegetable", 41, 0.9, 9.6, 0.2, 61,
    [[240, 120, 40], [250, 150, 60], [222, 100, 42]], 80, 150, 0.3),
  f("tomato", "Tomato", "🍅", "vegetable", 18, 0.9, 3.9, 0.2, 123,
    [[218, 50, 46], [234, 72, 62], [122, 160, 70]], 74, 118, 0.26),
  f("corn", "Sweet Corn", "🌽", "vegetable", 86, 3.3, 19.0, 1.4, 90,
    [[250, 210, 70], [240, 180, 50], [122, 172, 82]], 70, 196, 0.62),
  f("cucumber", "Cucumber", "🥒", "vegetable", 15, 0.7, 3.6, 0.1, 104,
    [[92, 152, 70], [120, 172, 92], [62, 112, 60]], 48, 138, 0.3),
  f("potato", "Potato", "🥔", "vegetable", 77, 2.0, 17.5, 0.1, 173,
    [[200, 166, 112], [220, 186, 132], [172, 136, 90]], 32, 172, 0.36),
  f("bell-pepper", "Bell Pepper", "🫑", "vegetable", 31, 1.0, 6.0, 0.3, 119,
    [[206, 40, 42], [92, 172, 60], [240, 196, 50]], 74, 128, 0.3),
  f("spinach", "Spinach", "🥬", "vegetable", 23, 2.9, 3.6, 0.4, 30,
    [[52, 118, 48], [74, 146, 62], [38, 96, 42]], 58, 92, 0.6),
  f("cauliflower", "Cauliflower", "🥦", "vegetable", 25, 1.9, 5.0, 0.3, 107,
    [[240, 236, 214], [228, 222, 196], [186, 200, 150]], 18, 226, 0.68),

  // ----------------------------------------------------------------- grains
  f("rice", "Steamed Rice", "🍚", "grain", 130, 2.7, 28.0, 0.3, 158,
    [[246, 243, 233], [234, 230, 216], [220, 216, 200]], 10, 236, 0.5),
  f("bread", "Bread", "🍞", "grain", 265, 9.0, 49.0, 3.2, 60,
    [[214, 164, 98], [236, 196, 142], [180, 130, 80]], 38, 168, 0.44),
  f("roti", "Chapati / Roti", "🫓", "grain", 297, 11.0, 46.0, 8.0, 40,
    [[226, 190, 130], [240, 216, 170], [200, 160, 104]], 30, 190, 0.52),
  f("pasta", "Pasta", "🍝", "grain", 158, 5.8, 31.0, 0.9, 200,
    [[246, 226, 152], [230, 190, 110], [198, 138, 70]], 44, 188, 0.58),
  f("oatmeal", "Oatmeal", "🥣", "grain", 389, 16.9, 66.0, 6.9, 40,
    [[230, 210, 176], [214, 194, 158], [246, 236, 212]], 18, 208, 0.4),
  f("dosa", "Dosa", "🥞", "grain", 168, 4.0, 30.0, 3.5, 120,
    [[232, 196, 130], [244, 220, 168], [206, 164, 96]], 40, 200, 0.4),
  f("idli", "Idli", "🥟", "grain", 130, 3.0, 26.0, 0.4, 80,
    [[246, 246, 238], [234, 234, 224], [218, 218, 208]], 8, 236, 0.42),
  f("poha", "Poha", "🍛", "grain", 130, 2.6, 27.0, 1.2, 150,
    [[238, 206, 138], [250, 226, 172], [222, 180, 110]], 34, 210, 0.5),

  // --------------------------------------------------------------- protein
  f("egg", "Boiled Egg", "🍳", "protein", 155, 13.0, 1.1, 11.0, 50,
    [[250, 240, 220], [250, 192, 62], [244, 224, 190]], 22, 226, 0.3),
  f("omelette", "Omelette", "🍳", "protein", 196, 13.6, 3.1, 15.0, 100,
    [[248, 200, 88], [240, 180, 70], [252, 232, 180]], 52, 196, 0.42),
  f("grilled-chicken", "Grilled Chicken", "🍗", "protein", 165, 31.0, 0.0, 3.6, 120,
    [[202, 142, 92], [180, 112, 62], [240, 212, 172]], 38, 156, 0.56),
  f("fried-chicken", "Fried Chicken", "🍗", "protein", 247, 27.0, 8.0, 14.0, 140,
    [[220, 152, 70], [190, 122, 50], [240, 192, 112]], 52, 162, 0.74),
  f("salmon", "Salmon Fillet", "🐟", "protein", 208, 20.0, 0.0, 13.0, 154,
    [[234, 120, 80], [250, 152, 102], [208, 92, 60]], 62, 158, 0.34),
  f("fish-fry", "Fish Fry", "🐟", "protein", 230, 18.0, 12.0, 12.0, 120,
    [[230, 180, 90], [210, 150, 70], [246, 216, 152]], 48, 186, 0.66),
  f("paneer", "Paneer", "🧀", "protein", 265, 18.0, 3.5, 20.8, 100,
    [[248, 244, 232], [240, 232, 210], [252, 250, 240]], 10, 240, 0.24),
  f("dal", "Dal / Lentils", "🍲", "protein", 116, 9.0, 20.0, 0.4, 200,
    [[232, 172, 78], [214, 150, 62], [246, 206, 132]], 58, 176, 0.32),

  // ----------------------------------------------------------------- dairy
  f("milk", "Milk", "🥛", "dairy", 61, 3.2, 4.8, 3.3, 244,
    [[250, 250, 245], [240, 242, 235], [226, 229, 222]], 6, 244, 0.06),
  f("yogurt", "Yogurt / Curd", "🍶", "dairy", 59, 10.0, 3.6, 0.4, 170,
    [[248, 246, 240], [238, 236, 228], [255, 252, 246]], 6, 242, 0.12),
  f("cheese", "Cheese", "🧀", "dairy", 402, 25.0, 1.3, 33.0, 30,
    [[250, 200, 60], [244, 178, 48], [240, 214, 140]], 66, 200, 0.28),
  f("butter", "Butter", "🧈", "dairy", 717, 0.9, 0.1, 81.0, 14,
    [[250, 232, 150], [244, 220, 130], [252, 244, 208]], 56, 228, 0.18),

  // ----------------------------------------------------------------- dishes
  f("salad", "Fresh Salad", "🥗", "dish", 100, 2.5, 8.0, 6.0, 200,
    [[92, 142, 70], [152, 192, 112], [222, 202, 142]], 46, 158, 0.68),
  f("biryani", "Biryani", "🍛", "dish", 190, 6.0, 26.0, 7.0, 250,
    [[230, 190, 112], [200, 142, 80], [122, 162, 80]], 42, 176, 0.6),
  f("curry", "Vegetable Curry", "🍛", "dish", 110, 3.5, 12.0, 5.0, 200,
    [[206, 132, 62], [176, 104, 46], [228, 178, 104]], 58, 142, 0.46),
  f("pizza", "Pizza", "🍕", "dish", 266, 11.0, 33.0, 10.0, 107,
    [[220, 170, 90], [200, 82, 52], [240, 210, 150]], 56, 168, 0.62),
  f("burger", "Burger", "🍔", "dish", 295, 17.0, 24.0, 14.0, 200,
    [[210, 152, 82], [150, 92, 50], [112, 152, 62]], 52, 148, 0.66),
  f("sandwich", "Sandwich", "🥪", "dish", 250, 12.0, 28.0, 10.0, 150,
    [[226, 182, 122], [152, 182, 92], [240, 206, 152]], 42, 190, 0.5),
  f("sushi", "Sushi Roll", "🍣", "dish", 145, 6.0, 30.0, 0.7, 150,
    [[240, 240, 234], [238, 92, 82], [34, 42, 46]], 18, 210, 0.6),
  f("soup", "Soup", "🍲", "dish", 40, 2.0, 5.0, 1.5, 250,
    [[230, 142, 62], [214, 122, 52], [246, 202, 152]], 52, 158, 0.34),
  f("noodles", "Noodles", "🍜", "dish", 138, 4.5, 25.0, 2.1, 200,
    [[240, 200, 96], [226, 172, 70], [150, 96, 46]], 44, 186, 0.62),
  f("fried-rice", "Fried Rice", "🍚", "dish", 163, 4.1, 25.0, 5.1, 200,
    [[232, 206, 140], [206, 172, 100], [140, 168, 88]], 36, 196, 0.56),
  f("samosa", "Samosa", "🥟", "dish", 262, 5.0, 32.0, 14.0, 60,
    [[220, 164, 88], [240, 200, 130], [188, 130, 60]], 50, 172, 0.62),

  // -------------------------------------------------------------- desserts
  f("ice-cream", "Ice Cream", "🍦", "dessert", 207, 3.5, 24.0, 11.0, 72,
    [[250, 230, 202], [244, 190, 172], [240, 222, 242]], 16, 224, 0.34),
  f("cake", "Cake", "🍰", "dessert", 350, 5.0, 50.0, 15.0, 80,
    [[250, 230, 216], [234, 150, 160], [220, 160, 122]], 24, 214, 0.4),
  f("chocolate", "Chocolate", "🍫", "dessert", 546, 5.0, 61.0, 31.0, 40,
    [[112, 70, 46], [80, 50, 30], [150, 106, 70]], 46, 78, 0.3),
  f("cookies", "Cookies", "🍪", "dessert", 490, 6.0, 64.0, 22.0, 30,
    [[210, 160, 96], [230, 186, 122], [150, 100, 56]], 40, 176, 0.54),
  f("donut", "Donut", "🍩", "dessert", 452, 5.0, 51.0, 25.0, 60,
    [[235, 176, 112], [244, 150, 170], [220, 152, 96]], 42, 186, 0.36),
  f("gulab-jamun", "Gulab Jamun", "🍮", "dessert", 360, 4.0, 62.0, 12.0, 45,
    [[152, 82, 40], [176, 100, 48], [122, 64, 32]], 58, 100, 0.34),

  // ----------------------------------------------------------------- snacks
  f("french-fries", "French Fries", "🍟", "snack", 312, 3.4, 41.0, 15.0, 117,
    [[250, 202, 92], [244, 180, 70], [230, 162, 62]], 66, 188, 0.72),
  f("almonds", "Almonds / Nuts", "🥜", "snack", 579, 21.0, 22.0, 50.0, 28,
    [[202, 162, 112], [180, 140, 96], [230, 202, 158]], 30, 170, 0.56),
  f("popcorn", "Popcorn", "🍿", "snack", 387, 12.0, 78.0, 4.5, 30,
    [[250, 240, 200], [240, 222, 168], [252, 248, 232]], 22, 236, 0.72),
  f("chips", "Potato Chips", "🥔", "snack", 536, 7.0, 53.0, 35.0, 28,
    [[242, 202, 116], [226, 178, 92], [250, 226, 168]], 42, 198, 0.52),

  // -------------------------------------------------------------- beverages
  f("coffee", "Coffee", "☕", "beverage", 2, 0.1, 0.0, 0.0, 240,
    [[82, 52, 32], [60, 40, 26], [150, 112, 82]], 56, 66, 0.2),
  f("green-tea", "Green Tea", "🍵", "beverage", 1, 0.0, 0.3, 0.0, 240,
    [[152, 182, 92], [120, 162, 70], [212, 226, 182]], 44, 172, 0.16),
  f("orange-juice", "Orange Juice", "🧃", "beverage", 45, 0.7, 10.4, 0.2, 250,
    [[250, 160, 40], [244, 140, 30], [255, 192, 82]], 76, 176, 0.14),
  f("smoothie", "Berry Smoothie", "🥤", "beverage", 60, 1.5, 13.0, 0.6, 300,
    [[196, 72, 132], [164, 52, 104], [226, 128, 172]], 58, 132, 0.2),
];

export const FOOD_BY_KEY: Record<string, FoodItem> = Object.fromEntries(
  FOODS.map((item) => [item.key, item]),
);

export const CATEGORY_LABEL: Record<FoodCategory, string> = {
  fruit: "Fruit",
  vegetable: "Vegetable",
  grain: "Grain & Cereal",
  protein: "Protein",
  dairy: "Dairy",
  dish: "Prepared Dish",
  dessert: "Dessert",
  snack: "Snack",
  beverage: "Beverage",
};

export const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export const MEAL_META: Record<
  MealType,
  { label: string; emoji: string; hint: string }
> = {
  breakfast: { label: "Breakfast", emoji: "🌅", hint: "Morning meal" },
  lunch: { label: "Lunch", emoji: "☀️", hint: "Midday meal" },
  dinner: { label: "Dinner", emoji: "🌙", hint: "Evening meal" },
  snack: { label: "Snack", emoji: "🍎", hint: "In-between bites" },
};
