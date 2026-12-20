import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Flame, Globe, ListChecks, Utensils } from "lucide-react";
import { getMealById } from "@/lib/themealdb";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RecipeActions } from "@/components/RecipeActions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const meal = await getMealById(id);
  if (!meal) {
    return { title: "Recipe Not Found" };
  }

  return {
    title: `${meal.title} (${meal.area} ${meal.category})`,
    description: `Cook ${meal.title} with ${meal.ingredients.length} ingredients. Estimated ${meal.nutrition.calories} kcal, ${meal.nutrition.proteinG}g protein per serving.`,
    openGraph: {
      title: `${meal.title} | NutriPlate`,
      description: `${meal.area} ${meal.category} recipe with nutrition breakdown and step-by-step instructions.`,
      images: [{ url: meal.thumbnail, alt: meal.title }],
    },
  };
}

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [meal, user] = await Promise.all([getMealById(id), getCurrentUser()]);

  if (!meal) {
    notFound();
  }

  let initiallySaved = false;
  if (user) {
    const existing = await prisma.savedRecipe.findUnique({
      where: { userId_mealId: { userId: user.id, mealId: meal.id } },
    });
    initiallySaved = Boolean(existing);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: meal.title,
    image: [meal.thumbnail],
    recipeCategory: meal.category,
    recipeCuisine: meal.area,
    nutrition: {
      "@type": "NutritionInformation",
      calories: `${meal.nutrition.calories} calories`,
      proteinContent: `${meal.nutrition.proteinG} g`,
      carbohydrateContent: `${meal.nutrition.carbsG} g`,
      fatContent: `${meal.nutrition.fatG} g`,
      fiberContent: `${meal.nutrition.fiberG} g`,
    },
    recipeIngredient: meal.ingredients.map(
      (i) => `${i.measure} ${i.name}`.trim()
    ),
    recipeInstructions: meal.instructions.map((step, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      text: step,
    })),
  };

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all recipes
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left column: image + nutrition */}
        <div className="space-y-6 lg:col-span-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-sm">
            <Image
              src={meal.thumbnail}
              alt={`${meal.title} plated dish`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>

          {/* Estimated Nutrition Card */}
          <section
            aria-labelledby="nutrition-heading"
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
          >
            <h2
              id="nutrition-heading"
              className="text-sm font-bold uppercase tracking-wider text-stone-500"
            >
              Estimated Nutrition (Per Serving)
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
              <div className="rounded-xl bg-amber-50 p-3 text-center">
                <p className="text-xs font-medium text-amber-900">Calories</p>
                <p className="mt-1 text-xl font-extrabold text-amber-800">
                  {meal.nutrition.calories}
                </p>
                <p className="text-[11px] text-amber-700">kcal</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-center">
                <p className="text-xs font-medium text-emerald-900">Protein</p>
                <p className="mt-1 text-xl font-extrabold text-emerald-800">
                  {meal.nutrition.proteinG}g
                </p>
                <p className="text-[11px] text-emerald-700">muscle &amp; repair</p>
              </div>
              <div className="rounded-xl bg-stone-100 p-3 text-center">
                <p className="text-xs font-medium text-stone-700">Carbs</p>
                <p className="mt-1 text-xl font-extrabold text-stone-900">
                  {meal.nutrition.carbsG}g
                </p>
                <p className="text-[11px] text-stone-600">
                  Fiber: {meal.nutrition.fiberG}g
                </p>
              </div>
              <div className="rounded-xl bg-stone-100 p-3 text-center">
                <p className="text-xs font-medium text-stone-700">Fat</p>
                <p className="mt-1 text-xl font-extrabold text-stone-900">
                  {meal.nutrition.fatG}g
                </p>
                <p className="text-[11px] text-stone-600">total lipids</p>
              </div>
            </div>
          </section>

          <RecipeActions
            meal={{
              id: meal.id,
              title: meal.title,
              category: meal.category,
              area: meal.area,
              thumbnail: meal.thumbnail,
              calories: meal.nutrition.calories,
              proteinG: meal.nutrition.proteinG,
              carbsG: meal.nutrition.carbsG,
              fatG: meal.nutrition.fatG,
            }}
            isAuthenticated={Boolean(user)}
            initiallySaved={initiallySaved}
          />
        </div>

        {/* Right column: title, ingredients, instructions */}
        <div className="space-y-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {meal.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {meal.area} Cuisine
              </span>
              {meal.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-xs text-stone-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              {meal.title}
            </h1>
          </div>

          {/* Ingredients */}
          <section aria-labelledby="ingredients-heading">
            <h2
              id="ingredients-heading"
              className="flex items-center gap-2 text-xl font-bold text-stone-900"
            >
              <ListChecks className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              Ingredients ({meal.ingredients.length})
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {meal.ingredients.map((item, idx) => (
                <li
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm"
                >
                  <span className="font-medium text-stone-900">{item.name}</span>
                  <span className="text-stone-600">{item.measure}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Instructions */}
          <section aria-labelledby="instructions-heading">
            <h2
              id="instructions-heading"
              className="flex items-center gap-2 text-xl font-bold text-stone-900"
            >
              <Utensils className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              Preparation Steps
            </h2>
            <ol className="mt-4 space-y-4">
              {meal.instructions.map((step, idx) => (
                <li
                  key={idx}
                  className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-stone-700">{step}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </article>
  );
}
