import { FALLBACK_CATEGORIES, FALLBACK_MEALS } from "./fallback-data";

export interface MealSummary {
  id: string;
  title: string;
  thumbnail: string;
  category?: string;
  area?: string;
}

export interface MealIngredient {
  name: string;
  measure: string;
}

export interface NutritionEstimate {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export interface MealDetail extends MealSummary {
  category: string;
  area: string;
  instructions: string[];
  tags: string[];
  youtubeUrl: string | null;
  sourceUrl: string | null;
  ingredients: MealIngredient[];
  nutrition: NutritionEstimate;
}

export interface MealCategory {
  id: string;
  name: string;
  thumbnail: string;
  description: string;
}

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

interface RawMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  strTags?: string | null;
  strYoutube?: string | null;
  strSource?: string | null;
  [key: string]: string | null | undefined;
}

function normalizeIngredients(raw: RawMeal): MealIngredient[] {
  const list: MealIngredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = raw[`strIngredient${i}`]?.trim();
    const measure = raw[`strMeasure${i}`]?.trim() ?? "";
    if (name) {
      list.push({ name, measure });
    }
  }
  return list;
}

export function estimateMealNutrition(
  ingredients: MealIngredient[],
  category: string
): NutritionEstimate {
  let protein = 8;
  let carbs = 14;
  let fat = 6;
  let fiber = 2;

  for (const item of ingredients) {
    const lower = item.name.toLowerCase();
    if (
      /(chicken|beef|pork|salmon|tuna|fish|shrimp|prawns|lamb|turkey|egg|tofu|lentil|chickpea|bean)/.test(
        lower
      )
    ) {
      protein += 11;
      fat += 4;
    } else if (
      /(rice|pasta|spaghetti|noodle|bread|flour|potato|oat|quinoa|tortilla|couscous)/.test(
        lower
      )
    ) {
      carbs += 18;
      protein += 3;
      fiber += 2;
    } else if (
      /(oil|butter|cream|cheese|milk|yogurt|coconut|avocado|nut|almond|peanut)/.test(
        lower
      )
    ) {
      fat += 8;
      protein += 2;
    } else if (
      /(sugar|honey|syrup|chocolate|jam|maple)/.test(lower)
    ) {
      carbs += 14;
    } else if (
      /(tomato|onion|garlic|pepper|spinach|carrot|broccoli|mushroom|zucchini|lettuce|cucumber|pea|corn)/.test(
        lower
      )
    ) {
      carbs += 4;
      fiber += 2;
    }
  }

  if (category.toLowerCase() === "dessert") {
    carbs += 18;
    fat += 6;
  } else if (category.toLowerCase() === "vegetarian" || category.toLowerCase() === "vegan") {
    fiber += 4;
  }

  const calories = Math.round(protein * 4 + carbs * 4 + fat * 9);
  return {
    calories,
    proteinG: Math.round(protein),
    carbsG: Math.round(carbs),
    fatG: Math.round(fat),
    fiberG: Math.round(fiber),
  };
}

function mapRawMealToDetail(raw: RawMeal): MealDetail {
  const category = raw.strCategory ?? "General";
  const ingredients = normalizeIngredients(raw);
  const instructions = (raw.strInstructions ?? "")
    .split(/\r?\n/)
    .map((step) => step.trim())
    .filter((step) => step.length > 0);

  return {
    id: raw.idMeal,
    title: raw.strMeal,
    thumbnail: raw.strMealThumb,
    category,
    area: raw.strArea ?? "International",
    instructions,
    tags: raw.strTags
      ? raw.strTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
    youtubeUrl: raw.strYoutube?.trim() || null,
    sourceUrl: raw.strSource?.trim() || null,
    ingredients,
    nutrition: estimateMealNutrition(ingredients, category),
  };
}

async function fetchMealDb<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function searchMeals(query: string): Promise<MealDetail[]> {
  const trimmed = query.trim();
  const data = await fetchMealDb<{ meals: RawMeal[] | null }>(
    `/search.php?s=${encodeURIComponent(trimmed)}`
  );
  if (data?.meals && data.meals.length > 0) {
    return data.meals.map(mapRawMealToDetail);
  }
  const q = trimmed.toLowerCase();
  if (!q) return FALLBACK_MEALS;
  return FALLBACK_MEALS.filter(
    (m) =>
      m.title.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.area.toLowerCase().includes(q) ||
      m.ingredients.some((i) => i.name.toLowerCase().includes(q))
  );
}

export async function filterMealsByCategory(
  category: string
): Promise<MealSummary[]> {
  const data = await fetchMealDb<{ meals: RawMeal[] | null }>(
    `/filter.php?c=${encodeURIComponent(category)}`
  );
  if (data?.meals && data.meals.length > 0) {
    return data.meals.map((m) => ({
      id: m.idMeal,
      title: m.strMeal,
      thumbnail: m.strMealThumb,
      category,
    }));
  }
  const catLower = category.toLowerCase();
  return FALLBACK_MEALS.filter(
    (m) => m.category.toLowerCase() === catLower
  );
}

export async function filterMealsByArea(area: string): Promise<MealSummary[]> {
  const data = await fetchMealDb<{ meals: RawMeal[] | null }>(
    `/filter.php?a=${encodeURIComponent(area)}`
  );
  if (data?.meals && data.meals.length > 0) {
    return data.meals.map((m) => ({
      id: m.idMeal,
      title: m.strMeal,
      thumbnail: m.strMealThumb,
      area,
    }));
  }
  const areaLower = area.toLowerCase();
  return FALLBACK_MEALS.filter((m) => m.area.toLowerCase() === areaLower);
}

export async function getMealById(id: string): Promise<MealDetail | null> {
  if (!/^\d+$/.test(id)) return null;
  const fallback = FALLBACK_MEALS.find((m) => m.id === id);
  if (fallback) return fallback;

  const data = await fetchMealDb<{ meals: RawMeal[] | null }>(
    `/lookup.php?i=${encodeURIComponent(id)}`
  );
  if (!data?.meals?.[0]) return null;
  return mapRawMealToDetail(data.meals[0]);
}

export async function getCategories(): Promise<MealCategory[]> {
  const data = await fetchMealDb<{
    categories: Array<{
      idCategory: string;
      strCategory: string;
      strCategoryThumb: string;
      strCategoryDescription: string;
    }> | null;
  }>("/categories.php");
  if (data?.categories && data.categories.length > 0) {
    return data.categories.map((c) => ({
      id: c.idCategory,
      name: c.strCategory,
      thumbnail: c.strCategoryThumb,
      description: c.strCategoryDescription,
    }));
  }
  return FALLBACK_CATEGORIES.map((name, idx) => ({
    id: String(idx + 1),
    name,
    thumbnail: "",
    description: `${name} recipes`,
  }));
}

export async function getAreas(): Promise<string[]> {
  const data = await fetchMealDb<{
    meals: Array<{ strArea: string }> | null;
  }>("/list.php?a=list");
  if (data?.meals && data.meals.length > 0) {
    return data.meals.map((a) => a.strArea).filter(Boolean);
  }
  return Array.from(new Set(FALLBACK_MEALS.map((m) => m.area)));
}

export async function getFeaturedMeals(): Promise<MealDetail[]> {
  const data = await fetchMealDb<{ meals: RawMeal[] | null }>("/search.php?s=");
  if (data?.meals && data.meals.length > 0) {
    return data.meals.slice(0, 12).map(mapRawMealToDetail);
  }
  return FALLBACK_MEALS;
}
