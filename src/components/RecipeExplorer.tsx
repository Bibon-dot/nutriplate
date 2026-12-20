"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Flame, Globe, Search, Utensils } from "lucide-react";
import type { MealSummary } from "@/lib/themealdb";

interface RecipeExplorerProps {
  initialMeals: MealSummary[];
  categories: string[];
}

const EXAMPLE_SEARCHES = [
  "Pasta",
  "Chicken Curry",
  "Salmon",
  "Tacos",
  "Risotto",
  "Pancakes",
];

export function RecipeExplorer({
  initialMeals,
  categories,
}: RecipeExplorerProps) {
  const [meals, setMeals] = useState<MealSummary[]>(initialMeals);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runSearch(term: string) {
    setQuery(term);
    setLoading(true);
    setError(null);
    setActiveCategory("All");
    try {
      const res = await fetch(
        `/api/recipes?q=${encodeURIComponent(term.trim())}`
      );
      if (!res.ok) throw new Error("Failed to fetch recipes");
      const data = (await res.json()) as { meals: MealSummary[] };
      setMeals(data.meals);
    } catch {
      setError("Could not load recipes right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    await runSearch(query);
  }

  async function handleCategorySelect(category: string) {
    setActiveCategory(category);
    setQuery("");
    setLoading(true);
    setError(null);
    try {
      const url =
        category === "All"
          ? "/api/recipes"
          : `/api/recipes?category=${encodeURIComponent(category)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to filter recipes");
      const data = (await res.json()) as { meals: MealSummary[] };
      setMeals(data.meals);
    } catch {
      setError("Could not filter recipes. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="explore-heading" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        role="search"
        aria-label="Search recipes"
        className="mx-auto max-w-2xl"
      >
        <label htmlFor="recipe-search" className="sr-only">
          Search recipes by name or ingredient
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              id="recipe-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes (e.g., salmon, pasta, curry, tacos)..."
              className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-11 pr-4 text-sm text-stone-900 placeholder:text-stone-400 shadow-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </form>

      {/* Example Searches */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs font-medium text-stone-500">Examples:</span>
        {EXAMPLE_SEARCHES.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => runSearch(term)}
            className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            {term}
          </button>
        ))}
      </div>

      {/* Category Filter Pills */}
      <div
        className="mt-6 flex flex-wrap items-center justify-center gap-2"
        role="group"
        aria-label="Filter recipes by category"
      >
        {["All", ...categories].map((cat) => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleCategorySelect(cat)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                isSelected
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Results Header */}
      <div className="mt-10 flex items-center justify-between">
        <h2 id="explore-heading" className="text-xl font-bold text-stone-900 sm:text-2xl">
          {query
            ? `Search results for "${query}"`
            : activeCategory === "All"
            ? "Featured Global Recipes"
            : `${activeCategory} Recipes`}
        </h2>
        <span className="text-sm text-stone-600" aria-live="polite">
          {meals.length} {meals.length === 1 ? "recipe" : "recipes"}
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Recipe Grid */}
      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-stone-200/70"
            />
          ))}
        </div>
      ) : meals.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <Utensils className="mx-auto h-10 w-10 text-stone-400" aria-hidden="true" />
          <p className="mt-3 text-base font-medium text-stone-900">
            No recipes found
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Try a different search keyword or select another category.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {meals.map((meal) => (
            <article
              key={meal.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <Link
                href={`/recipes/${meal.id}`}
                className="flex flex-1 flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                  <Image
                    src={meal.thumbnail}
                    alt={`${meal.title} dish`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <h3 className="line-clamp-2 text-base font-semibold text-stone-900 group-hover:text-emerald-800">
                    {meal.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-stone-600">
                    {meal.category && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-800">
                        <Flame className="h-3 w-3" aria-hidden="true" />
                        {meal.category}
                      </span>
                    )}
                    {meal.area && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 font-medium text-stone-700">
                        <Globe className="h-3 w-3" aria-hidden="true" />
                        {meal.area}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
