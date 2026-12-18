import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/server/auth";
import { readStore } from "@/server/store";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const db = readStore();
  const challenge = db.challenges.find((c) => c._id === id);

  if (!challenge) {
    return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  }

  const stats = db.analytics[challenge._id];
  const totalScans = stats?.totalScans ?? 0;
  const successfulAttempts = stats?.successfulAttempts ?? 0;
  const failedAttempts = stats?.failedAttempts ?? 0;
  const completedAttempts = successfulAttempts + failedAttempts;
  const successRate =
    completedAttempts > 0
      ? Math.round((successfulAttempts / completedAttempts) * 100)
      : 0;

  return NextResponse.json({
    challenge: {
      _id: challenge._id,
      title: challenge.title,
      uniqueCode: challenge.uniqueCode,
      isActive: challenge.isActive,
      personName: challenge.personName,
      createdAt: challenge.createdAt,
    },
    analytics: {
      totalScans,
      successfulAttempts,
      failedAttempts,
      completedAttempts,
      successRate,
    },
  });
}
