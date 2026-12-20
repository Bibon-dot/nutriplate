import { FALLBACK_NUTRITION_ITEMS } from "./fallback-data";

export interface FoodNutritionItem {
  code: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  nutriscoreGrade: string | null;
  caloriesPer100g: number | null;
  proteinPer100g: number | null;
  carbsPer100g: number | null;
  fatPer100g: number | null;
  fiberPer100g: number | null;
  sugarPer100g: number | null;
}

interface OpenFoodFactsProduct {
  code?: string;
  product_name?: string;
  brands?: string;
  image_front_small_url?: string;
  nutriscore_grade?: string;
  nutriments?: {
    "energy-kcal_100g"?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
    fiber_100g?: number;
    sugars_100g?: number;
  };
}

export async function searchFoodNutrition(
  query: string
): Promise<FoodNutritionItem[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  try {
    const url = new URL("https://world.openfoodfacts.org/cgi/search.pl");
    url.searchParams.set("search_terms", trimmed);
    url.searchParams.set("search_simple", "1");
    url.searchParams.set("action", "process");
    url.searchParams.set("json", "1");
    url.searchParams.set("page_size", "12");
    url.searchParams.set(
      "fields",
      "code,product_name,brands,image_front_small_url,nutriscore_grade,nutriments"
    );

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "NutriPlate/1.0",
      },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return filterFallbackNutrition(trimmed);
    const data = (await res.json()) as { products?: OpenFoodFactsProduct[] };
    if (!data.products || data.products.length === 0) {
      return filterFallbackNutrition(trimmed);
    }

    return data.products
      .filter((p) => p.product_name && p.nutriments)
      .map((p) => ({
        code: p.code ?? String(Math.random()),
        name: p.product_name!.trim(),
        brand: p.brands?.trim() || null,
        imageUrl: p.image_front_small_url || null,
        nutriscoreGrade: p.nutriscore_grade?.toUpperCase() || null,
        caloriesPer100g:
          typeof p.nutriments?.["energy-kcal_100g"] === "number"
            ? Math.round(p.nutriments["energy-kcal_100g"])
            : null,
        proteinPer100g:
          typeof p.nutriments?.proteins_100g === "number"
            ? Math.round(p.nutriments.proteins_100g * 10) / 10
            : null,
        carbsPer100g:
          typeof p.nutriments?.carbohydrates_100g === "number"
            ? Math.round(p.nutriments.carbohydrates_100g * 10) / 10
            : null,
        fatPer100g:
          typeof p.nutriments?.fat_100g === "number"
            ? Math.round(p.nutriments.fat_100g * 10) / 10
            : null,
        fiberPer100g:
          typeof p.nutriments?.fiber_100g === "number"
            ? Math.round(p.nutriments.fiber_100g * 10) / 10
            : null,
        sugarPer100g:
          typeof p.nutriments?.sugars_100g === "number"
            ? Math.round(p.nutriments.sugars_100g * 10) / 10
            : null,
      }));
  } catch {
    return filterFallbackNutrition(trimmed);
  }
}

function filterFallbackNutrition(query: string): FoodNutritionItem[] {
  const q = query.toLowerCase();
  return FALLBACK_NUTRITION_ITEMS.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      (item.brand && item.brand.toLowerCase().includes(q))
  );
}
