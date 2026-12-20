import type { Metadata } from "next";
import { NutritionSearch } from "@/components/NutritionSearch";

export const metadata: Metadata = {
  title: "Ingredient Nutrition Lookup",
  description:
    "Search real-time macronutrients, calories, fiber, and Nutri-Score grades for thousands of ingredients via OpenFoodFacts.",
};

export default function NutritionPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
          Ingredient Nutrition Lookup
        </h1>
        <p className="mt-3 text-base text-stone-600">
          Query live nutritional profiles per 100g (calories, protein,
          carbohydrates, fat, fiber, and Nutri-Score) powered by our back-end
          OpenFoodFacts integration.
        </p>
      </div>
      <NutritionSearch />
    </div>
  );
}
