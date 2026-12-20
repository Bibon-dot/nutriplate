"use client";

import Image from "next/image";
import { useState } from "react";
import { Search, Sparkles } from "lucide-react";
import type { FoodNutritionItem } from "@/lib/openfoodfacts";

const QUICK_TERMS = ["Oats", "Greek Yogurt", "Olive Oil", "Avocado", "Salmon"];

export function NutritionSearch() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<FoodNutritionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runSearch(term: string) {
    const clean = term.trim();
    if (!clean) return;
    setQuery(clean);
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const res = await fetch(`/api/nutrition?q=${encodeURIComponent(clean)}`);
      if (!res.ok) throw new Error("Lookup failed");
      const data = (await res.json()) as { items: FoodNutritionItem[] };
      setItems(data.items);
    } catch {
      setError("Could not reach the nutrition database. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(query);
  }

  return (
    <div className="mt-8">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search ingredient nutrition"
        className="mx-auto max-w-2xl"
      >
        <label htmlFor="nutrition-search" className="sr-only">
          Search food or ingredient name
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              id="nutrition-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter an ingredient or food (e.g., quinoa, cheddar, almond milk)..."
              className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-11 pr-4 text-sm text-stone-900 placeholder:text-stone-400 shadow-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 disabled:opacity-60"
          >
            {loading ? "Looking up..." : "Analyze"}
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs font-medium text-stone-500">Try:</span>
        {QUICK_TERMS.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => runSearch(term)}
            className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
          >
            {term}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-stone-200 bg-stone-200/70"
            />
          ))}
        </div>
      )}

      {!loading && searched && items.length === 0 && !error && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-stone-400" aria-hidden="true" />
          <p className="mt-2 font-medium text-stone-900">No nutrition entries found</p>
          <p className="mt-1 text-sm text-stone-600">
            Try a simpler ingredient name like &ldquo;rice&rdquo; or &ldquo;chicken&rdquo;.
          </p>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.code}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start gap-3">
                {item.imageUrl ? (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-contain p-1"
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-400">
                    <Sparkles className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="line-clamp-2 text-sm font-bold text-stone-900">
                    {item.name}
                  </h2>
                  {item.brand && (
                    <p className="truncate text-xs text-stone-500">{item.brand}</p>
                  )}
                  {item.nutriscoreGrade && (
                    <span className="mt-1 inline-block rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                      Nutri-Score {item.nutriscoreGrade}
                    </span>
                  )}
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-stone-100 pt-3 text-center text-xs">
                <div className="rounded-lg bg-amber-50 p-2">
                  <dt className="text-amber-800">Energy</dt>
                  <dd className="mt-0.5 font-bold text-amber-950">
                    {item.caloriesPer100g ?? "-"} kcal
                  </dd>
                </div>
                <div className="rounded-lg bg-emerald-50 p-2">
                  <dt className="text-emerald-800">Protein</dt>
                  <dd className="mt-0.5 font-bold text-emerald-950">
                    {item.proteinPer100g ?? "-"} g
                  </dd>
                </div>
                <div className="rounded-lg bg-stone-100 p-2">
                  <dt className="text-stone-600">Carbs</dt>
                  <dd className="mt-0.5 font-bold text-stone-900">
                    {item.carbsPer100g ?? "-"} g
                  </dd>
                </div>
                <div className="rounded-lg bg-stone-100 p-2">
                  <dt className="text-stone-600">Fat</dt>
                  <dd className="mt-0.5 font-bold text-stone-900">
                    {item.fatPer100g ?? "-"} g
                  </dd>
                </div>
                <div className="rounded-lg bg-stone-100 p-2">
                  <dt className="text-stone-600">Fiber</dt>
                  <dd className="mt-0.5 font-bold text-stone-900">
                    {item.fiberPer100g ?? "-"} g
                  </dd>
                </div>
                <div className="rounded-lg bg-stone-100 p-2">
                  <dt className="text-stone-600">Sugar</dt>
                  <dd className="mt-0.5 font-bold text-stone-900">
                    {item.sugarPer100g ?? "-"} g
                  </dd>
                </div>
              </dl>
              <p className="mt-2 text-right text-[11px] text-stone-400">
                Values per 100g
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
