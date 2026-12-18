import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/server/auth";
import { readStore } from "@/server/store";

export async function GET(req: NextRequest) {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const db = readStore();
  const totalQrCodes = db.challenges.length;
  const activeQrCodes = db.challenges.filter((c) => c.isActive).length;
  const disabledQrCodes = totalQrCodes - activeQrCodes;

  let totalScans = 0;
  let totalSuccessfulChallenges = 0;
  let totalFailedChallenges = 0;

  for (const stats of Object.values(db.analytics)) {
    totalScans += stats.totalScans || 0;
    totalSuccessfulChallenges += stats.successfulAttempts || 0;
    totalFailedChallenges += stats.failedAttempts || 0;
  }

  const recentChallenges = [...db.challenges]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5)
    .map((c) => {
      const stats = db.analytics[c._id];
      return {
        ...c,
        analytics: {
          totalScans: stats?.totalScans ?? 0,
          successfulAttempts: stats?.successfulAttempts ?? 0,
          failedAttempts: stats?.failedAttempts ?? 0,
        },
      };
    });

  return NextResponse.json({
    overview: {
      totalQrCodes,
      activeQrCodes,
      disabledQrCodes,
      totalScans,
      totalSuccessfulChallenges,
      totalFailedChallenges,
    },
    recentChallenges,
  });
}
