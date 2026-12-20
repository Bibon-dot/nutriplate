"use client";

import Link from "next/link";
import { useState } from "react";
import { Bookmark, BookmarkCheck, CalendarPlus, Check } from "lucide-react";

interface RecipeActionsProps {
  meal: {
    id: string;
    title: string;
    category: string;
    area: string;
    thumbnail: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
  isAuthenticated: boolean;
  initiallySaved: boolean;
}

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const SLOTS = ["Breakfast", "Lunch", "Dinner"];

export function RecipeActions({
  meal,
  isAuthenticated,
  initiallySaved,
}: RecipeActionsProps) {
  const [saved, setSaved] = useState(initiallySaved);
  const [saving, setSaving] = useState(false);
  const [dayOfWeek, setDayOfWeek] = useState("Monday");
  const [mealType, setMealType] = useState("Dinner");
  const [addingPlan, setAddingPlan] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5">
        <p className="text-sm font-medium text-stone-800">
          Want to save this recipe or add it to your weekly meal plan?
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Sign in to save
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            Create free account
          </Link>
        </div>
      </div>
    );
  }

  async function toggleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      if (saved) {
        const res = await fetch(
          `/api/saved-recipes?mealId=${encodeURIComponent(meal.id)}`,
          { method: "DELETE" }
        );
        if (res.ok) {
          setSaved(false);
          setFeedback("Removed from saved recipes.");
        }
      } else {
        const res = await fetch("/api/saved-recipes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mealId: meal.id,
            title: meal.title,
            category: meal.category,
            area: meal.area,
            thumbnail: meal.thumbnail,
            calories: meal.calories,
            proteinG: meal.proteinG,
            carbsG: meal.carbsG,
            fatG: meal.fatG,
          }),
        });
        if (res.ok) {
          setSaved(true);
          setFeedback("Recipe saved to your collection.");
        }
      }
    } finally {
      setSaving(false);
    }
  }

  async function addToMealPlan(e: React.FormEvent) {
    e.preventDefault();
    setAddingPlan(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayOfWeek,
          mealType,
          mealId: meal.id,
          title: meal.title,
          thumbnail: meal.thumbnail,
          calories: meal.calories,
          proteinG: meal.proteinG,
          carbsG: meal.carbsG,
          fatG: meal.fatG,
        }),
      });
      if (res.ok) {
        setFeedback(`Added to ${dayOfWeek} (${mealType}) in your meal plan!`);
      } else {
        setFeedback("Could not add to meal plan. Please try again.");
      }
    } finally {
      setAddingPlan(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={toggleSave}
          disabled={saving}
          aria-pressed={saved}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
            saved
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
          }`}
        >
          {saved ? (
            <>
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              Saved Recipe
            </>
          ) : (
            <>
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              Save Recipe
            </>
          )}
        </button>

        <Link
          href="/meal-plan"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          View Meal Plan &rarr;
        </Link>
      </div>

      <form
        onSubmit={addToMealPlan}
        className="border-t border-stone-200 pt-4"
        aria-label="Add recipe to weekly meal plan"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Add to Weekly Meal Plan
        </p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div>
            <label htmlFor="plan-day" className="sr-only">
              Day of week
            </label>
            <select
              id="plan-day"
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-emerald-700 focus:outline-none"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="plan-slot" className="sr-only">
              Meal slot
            </label>
            <select
              id="plan-slot"
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-emerald-700 focus:outline-none"
            >
              {SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={addingPlan}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 disabled:opacity-60"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            {addingPlan ? "Adding..." : "Add to Plan"}
          </button>
        </div>
      </form>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm font-medium text-emerald-800"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          {feedback}
        </p>
      )}
    </div>
  );
}
