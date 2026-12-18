import { NextResponse } from "next/server";
import { readStore } from "@/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readStore();
  const activeChallenges = db.challenges
    .filter((c) => c.isActive)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const featured = activeChallenges[0];
  if (!featured) {
    return NextResponse.json({ hasActive: false });
  }

  return NextResponse.json({
    hasActive: true,
    uniqueCode: featured.uniqueCode,
    title: featured.title,
  });
}
