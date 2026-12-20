import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-stone-600 sm:flex-row sm:px-6 lg:px-8">
        <div>
          <span className="font-semibold text-stone-900">NutriPlate</span> | Recipe &amp; Nutrition Explorer.
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="hover:text-emerald-700 underline-offset-4 hover:underline">
            Explore
          </Link>
          <Link href="/nutrition" className="hover:text-emerald-700 underline-offset-4 hover:underline">
            Nutrition Lookup
          </Link>
          <Link href="/meal-plan" className="hover:text-emerald-700 underline-offset-4 hover:underline">
            Meal Plan
          </Link>
          <span className="text-stone-400">|</span>
          <span>Data: TheMealDB &amp; OpenFoodFacts</span>
        </div>
      </div>
    </footer>
  );
}
