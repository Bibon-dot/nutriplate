import { NextResponse } from "next/server";
import { destroySession, isSameOriginRequest } from "@/lib/auth";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  await destroySession();
  return NextResponse.json({ ok: true });
}
