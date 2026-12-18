import { NextRequest, NextResponse } from "next/server";
import { readStore, withStoreWrite } from "@/server/store";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ uniqueCode: string }> }
) {
  const { uniqueCode } = await context.params;
  const track = req.nextUrl.searchParams.get("track") !== "false";

  const existing = readStore().challenges.find(
    (c) => c.uniqueCode === uniqueCode
  );
  if (!existing) {
    return NextResponse.json(
      { error: "Secret Santa challenge not found" },
      { status: 404 }
    );
  }

  if (track) {
    await withStoreWrite((db) => {
      const challenge = db.challenges.find((c) => c.uniqueCode === uniqueCode);
      if (!challenge) return;
      const stats = db.analytics[challenge._id] || {
        challengeId: challenge._id,
        totalScans: 0,
        successfulAttempts: 0,
        failedAttempts: 0,
        createdAt: new Date().toISOString(),
      };
      stats.totalScans += 1;
      db.analytics[challenge._id] = stats;
    });
  }

  if (!existing.isActive) {
    return NextResponse.json({
      uniqueCode: existing.uniqueCode,
      title: existing.title,
      isActive: false,
      message:
        "This Secret Santa QR challenge has been wrapped up and is currently inactive.",
    });
  }

  return NextResponse.json({
    uniqueCode: existing.uniqueCode,
    title: existing.title,
    isActive: true,
    allowRetry: existing.allowRetry,
  });
}
