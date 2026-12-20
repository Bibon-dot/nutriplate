import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isSameOriginRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

const goalSchema = z.object({
  dailyCalorieGoal: z.number().int().min(1000).max(5000),
});

export async function PATCH(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = goalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid calorie goal" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { dailyCalorieGoal: parsed.data.dailyCalorieGoal },
      select: { id: true, email: true, name: true, dailyCalorieGoal: true },
    });

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update goal" }, { status: 500 });
  }
}
