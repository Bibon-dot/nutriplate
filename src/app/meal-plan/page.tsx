import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MealPlanBoard } from "@/components/MealPlanBoard";

export const metadata: Metadata = {
  title: "My Weekly Meal Plan",
  description: "Manage your saved recipes and weekly nutrition plan.",
};

export default async function MealPlanPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [planItems, savedRecipes] = await Promise.all([
    prisma.mealPlanItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.savedRecipe.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-stone-900">
          {user.name}&apos;s Meal Plan &amp; Saved Recipes
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Organize your weekly meals and monitor daily calorie targets.
        </p>
      </div>

      <MealPlanBoard
        initialPlan={planItems}
        initialSaved={savedRecipes}
        initialGoal={user.dailyCalorieGoal}
      />
    </div>
  );
}
