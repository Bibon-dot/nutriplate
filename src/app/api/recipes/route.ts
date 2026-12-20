import { NextResponse } from "next/server";
import {
  filterMealsByArea,
  filterMealsByCategory,
  getFeaturedMeals,
  searchMeals,
} from "@/lib/themealdb";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim();
  const category = searchParams.get("category")?.trim();
  const area = searchParams.get("area")?.trim();

  if (query) {
    const meals = await searchMeals(query);
    return NextResponse.json({ meals });
  }
  if (category) {
    const meals = await filterMealsByCategory(category);
    return NextResponse.json({ meals });
  }
  if (area) {
    const meals = await filterMealsByArea(area);
    return NextResponse.json({ meals });
  }

  const meals = await getFeaturedMeals();
  return NextResponse.json({ meals });
}
