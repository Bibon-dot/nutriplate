import { NextResponse } from "next/server";
import { searchFoodNutrition } from "@/lib/openfoodfacts";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim() ?? "";
  if (!query || query.length > 80) {
    return NextResponse.json(
      { error: "Please provide a valid search term (1-80 characters)" },
      { status: 400 }
    );
  }

  const items = await searchFoodNutrition(query);
  return NextResponse.json({ items });
}
