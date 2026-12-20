"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Flame, Trash2, Bookmark, Check } from "lucide-react";

interface PlanItem {
  id: string;
  dayOfWeek: string;
  mealType: string;
  mealId: string;
  title: string;
  thumbnail: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

interface SavedRecipeItem {
  id: string;
  mealId: string;
  title: string;
  category: string;
  area: string;
  thumbnail: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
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

export function MealPlanBoard({
  initialPlan,
  initialSaved,
  initialGoal,
}: {
  initialPlan: PlanItem[];
  initialSaved: SavedRecipeItem[];
  initialGoal: number;
}) {
  const [plan, setPlan] = useState<PlanItem[]>(initialPlan);
  const [saved, setSaved] = useState<SavedRecipeItem[]>(initialSaved);
  const [goal, setGoal] = useState<number>(initialGoal);
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalSavedMsg, setGoalSavedMsg] = useState(false);

  async function removePlanItem(id: string) {
    const res = await fetch(`/api/meal-plan?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPlan((prev) => prev.filter((item) => item.id !== id));
    }
  }

  async function removeSavedRecipe(mealId: string) {
    const res = await fetch(
      `/api/saved-recipes?mealId=${encodeURIComponent(mealId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setSaved((prev) => prev.filter((r) => r.mealId !== mealId));
    }
  }

  async function updateGoal(e: React.FormEvent) {
    e.preventDefault();
    setSavingGoal(true);
    setGoalSavedMsg(false);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyCalorieGoal: Number(goal) }),
      });
      if (res.ok) {
        setGoalSavedMsg(true);
      }
    } finally {
      setSavingGoal(false);
    }
  }

  const totalWeeklyCalories = plan.reduce((sum, item) => sum + item.calories, 0);
  const totalWeeklyProtein = plan.reduce((sum, item) => sum + item.proteinG, 0);

  return (
    <div className="space-y-10">
      {/* Summary & Calorie Goal Card */}
      <section
        aria-label="Weekly nutrition summary"
        className="grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:grid-cols-3"
      >
        <div className="rounded-xl bg-emerald-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Planned Weekly Energy
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-950">
            {totalWeeklyCalories.toLocaleString()} kcal
          </p>
          <p className="text-xs text-emerald-700">
            Across {plan.length} scheduled {plan.length === 1 ? "meal" : "meals"}
          </p>
        </div>

        <div className="rounded-xl bg-amber-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Planned Weekly Protein
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-950">
            {totalWeeklyProtein} g
          </p>
          <p className="text-xs text-amber-700">
            Daily target: {goal.toLocaleString()} kcal/day
          </p>
        </div>

        <form onSubmit={updateGoal} className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50 p-4">
          <label
            htmlFor="daily-goal"
            className="text-xs font-semibold uppercase tracking-wider text-stone-600"
          >
            Update Daily Calorie Target
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="daily-goal"
              type="number"
              min={1000}
              max={5000}
              step={50}
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900 focus:border-emerald-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={savingGoal}
              className="rounded-lg bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {savingGoal ? "..." : "Save"}
            </button>
          </div>
          {goalSavedMsg && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Goal updated
            </p>
          )}
        </form>
      </section>

      {/* Weekly Schedule */}
      <section aria-labelledby="schedule-heading">
        <div className="flex items-center justify-between">
          <h2
            id="schedule-heading"
            className="flex items-center gap-2 text-xl font-bold text-stone-900"
          >
            <CalendarDays className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            Weekly Meal Schedule
          </h2>
          <Link
            href="/"
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            + Add more recipes
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {DAYS.map((day) => {
            const dayItems = plan.filter((i) => i.dayOfWeek === day);
            const dayCalories = dayItems.reduce((s, i) => s + i.calories, 0);
            const pct = Math.min(100, Math.round((dayCalories / goal) * 100));

            return (
              <div
                key={day}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                  <h3 className="font-bold text-stone-900">{day}</h3>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    {dayCalories} kcal
                  </span>
                </div>

                {/* Progress bar */}
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-100"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${day} calorie goal progress`}
                >
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-3 flex-1 space-y-2.5">
                  {dayItems.length === 0 ? (
                    <p className="py-6 text-center text-xs text-stone-400">
                      No meals scheduled
                    </p>
                  ) : (
                    dayItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2.5 rounded-xl border border-stone-100 bg-stone-50 p-2"
                      >
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-stone-200">
                          <Image
                            src={item.thumbnail}
                            alt={item.title}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            {item.mealType}
                          </span>
                          <Link
                            href={`/recipes/${item.mealId}`}
                            className="block truncate text-xs font-semibold text-stone-900 hover:underline"
                          >
                            {item.title}
                          </Link>
                          <span className="text-[11px] text-stone-500">
                            {item.calories} kcal · {item.proteinG}g P
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removePlanItem(item.id)}
                          aria-label={`Remove ${item.title} from ${day}`}
                          className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Recipes */}
      <section aria-labelledby="saved-heading">
        <h2
          id="saved-heading"
          className="flex items-center gap-2 text-xl font-bold text-stone-900"
        >
          <Bookmark className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          Saved Recipes ({saved.length})
        </h2>

        {saved.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-8 text-center">
            <p className="text-sm text-stone-600">
              You haven&apos;t saved any recipes yet.{" "}
              <Link href="/" className="font-semibold text-emerald-700 hover:underline">
                Explore recipes
              </Link>{" "}
              to build your collection.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((r) => (
              <article
                key={r.id}
                className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-xs"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                  <Image
                    src={r.thumbnail}
                    alt={r.title}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/recipes/${r.mealId}`}
                    className="block truncate text-sm font-bold text-stone-900 hover:text-emerald-700"
                  >
                    {r.title}
                  </Link>
                  <p className="text-xs text-stone-500">
                    {r.area} · {r.category}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-amber-800">
                    {r.calories} kcal · {r.proteinG}g protein
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeSavedRecipe(r.mealId)}
                  aria-label={`Remove ${r.title} from saved recipes`}
                  className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
