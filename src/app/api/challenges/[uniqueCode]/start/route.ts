import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  extractChallengeSessionToken,
  signChallengeSessionToken,
  verifyChallengeSessionToken,
} from "@/server/auth";
import { readStore, StoredChallenge, withStoreWrite } from "@/server/store";

function getSafeClue(challenge: StoredChallenge, clueNumber: 1 | 2 | 3) {
  const clue = challenge.clues.find((c) => c.clueNumber === clueNumber);
  if (!clue) {
    throw new Error("INCOMPLETE_CLUES");
  }
  return {
    clueNumber: clue.clueNumber,
    clueText: clue.clueText,
  };
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ uniqueCode: string }> }
) {
  const { uniqueCode } = await context.params;
  const body = await req.json().catch(() => ({}));
  const shouldReset = Boolean((body as { reset?: boolean })?.reset);

  const db = readStore();
  const challenge = db.challenges.find((c) => c.uniqueCode === uniqueCode);

  if (!challenge) {
    return NextResponse.json(
      { error: "Secret Santa challenge not found" },
      { status: 404 }
    );
  }

  if (!challenge.isActive) {
    return NextResponse.json(
      { error: "This QR challenge is currently disabled.", isActive: false },
      { status: 403 }
    );
  }

  const existingToken = extractChallengeSessionToken(req);
  if (existingToken) {
    const decoded = verifyChallengeSessionToken(existingToken);
    if (decoded && decoded.uniqueCode === uniqueCode) {
      const existingSession = db.sessions[decoded.sessionId];
      if (existingSession && existingSession.uniqueCode === uniqueCode) {
        if (!shouldReset && existingSession.status === "in_progress") {
          return NextResponse.json({
            sessionToken: existingToken,
            status: existingSession.status,
            currentClueNumber: existingSession.currentClueNumber,
            totalClues: 3,
            clue: getSafeClue(challenge, existingSession.currentClueNumber),
          });
        }

        if (
          shouldReset &&
          existingSession.status === "lost" &&
          !challenge.allowRetry
        ) {
          return NextResponse.json(
            { error: "Retrying this challenge is disabled by the organizer." },
            { status: 403 }
          );
        }
      }
    }
  }

  const sessionId = crypto.randomBytes(24).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  await withStoreWrite((writeDb) => {
    writeDb.sessions[sessionId] = {
      sessionId,
      challengeId: challenge._id,
      uniqueCode: challenge.uniqueCode,
      currentClueNumber: 1,
      status: "in_progress",
      attemptsCount: 0,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };
  });

  const sessionToken = signChallengeSessionToken(
    sessionId,
    challenge.uniqueCode
  );

  const response = NextResponse.json(
    {
      sessionToken,
      status: "in_progress",
      currentClueNumber: 1,
      totalClues: 3,
      clue: getSafeClue(challenge, 1),
    },
    { status: 201 }
  );

  response.cookies.set("challenge_session", sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 24 * 60 * 60,
  });

  return response;
}
