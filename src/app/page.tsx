import Link from "next/link";
import { Sparkles, CalendarDays, ShieldCheck } from "lucide-react";
import { getCategories, getFeaturedMeals } from "@/lib/themealdb";
import { RecipeExplorer } from "@/components/RecipeExplorer";

export default async function HomePage() {
  const [featuredMeals, allCategories] = await Promise.all([
    getFeaturedMeals(),
    getCategories(),
  ]);

  const curatedCategories = allCategories
    .map((c) => c.name)
    .filter((name) =>
      [
        "Beef",
        "Chicken",
        "Seafood",
        "Vegetarian",
        "Vegan",
        "Pasta",
        "Breakfast",
        "Dessert",
      ].includes(name)
    );

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-stone-200 bg-gradient-to-b from-emerald-50/70 to-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800 shadow-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Smart Recipe &amp; Nutrition Portal
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
              Cook Smarter. Track Nutrition.{" "}
              <span className="text-emerald-700">Plan Your Week.</span>
            </h1>
            <p className="mt-4 text-base text-stone-600 sm:text-lg">
              Explore curated global recipes, inspect real-time ingredient
              nutrition data via OpenFoodFacts, and organize your personal weekly
              meal plan with daily calorie targets.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-stone-700">
              <Link
                href="/nutrition"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 font-medium shadow-xs transition hover:bg-stone-50"
              >
                <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Ingredient Nutrition Lookup
              </Link>
              <Link
                href="/meal-plan"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 font-medium shadow-xs transition hover:bg-stone-50"
              >
                <CalendarDays className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Weekly Meal Planner
              </Link>
              <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Server-side sessions &amp; secure password hashing
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Explorer */}
      <RecipeExplorer
        initialMeals={featuredMeals}
        categories={
          curatedCategories.length > 0
            ? curatedCategories
            : ["Beef", "Chicken", "Seafood", "Vegetarian", "Pasta", "Dessert"]
        }
      />
    </div>
  );
}
