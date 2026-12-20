import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isSameOriginRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const saveSchema = z.object({
  mealId: z.string().min(1).max(32),
  title: z.string().min(1).max(200),
  category: z.string().min(1).max(80),
  area: z.string().min(1).max(80),
  thumbnail: z.string().min(1).max(500),
  calories: z.number().int().min(0).max(10000),
  proteinG: z.number().int().min(0).max(1000),
  carbsG: z.number().int().min(0).max(1000),
  fatG: z.number().int().min(0).max(1000),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const recipes = await prisma.savedRecipe.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ recipes });
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = saveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid recipe payload" }, { status: 400 });
    }

    const recipe = await prisma.savedRecipe.upsert({
      where: {
        userId_mealId: {
          userId: user.id,
          mealId: parsed.data.mealId,
        },
      },
      update: parsed.data,
      create: {
        userId: user.id,
        ...parsed.data,
      },
    });

    return NextResponse.json({ recipe }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save recipe" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const mealId = searchParams.get("mealId");
  if (!mealId) {
    return NextResponse.json({ error: "mealId is required" }, { status: 400 });
  }

  await prisma.savedRecipe.deleteMany({
    where: { userId: user.id, mealId },
  });

  return NextResponse.json({ ok: true });
}
