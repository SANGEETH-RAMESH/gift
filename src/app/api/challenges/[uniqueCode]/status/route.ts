import { NextRequest, NextResponse } from "next/server";
import {
  extractChallengeSessionToken,
  verifyChallengeSessionToken,
} from "@/server/auth";
import { readStore, StoredChallenge } from "@/server/store";

function buildPersonReveal(challenge: StoredChallenge) {
  return {
    name: challenge.personName,
    image: challenge.personImage,
    designation: challenge.designation || "",
    department: challenge.department || "",
  };
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ uniqueCode: string }> }
) {
  const { uniqueCode } = await context.params;
  const db = readStore();
  const challenge = db.challenges.find((c) => c.uniqueCode === uniqueCode);

  if (!challenge) {
    return NextResponse.json(
      { error: "Secret Santa challenge not found" },
      { status: 404 }
    );
  }

  if (!challenge.isActive) {
    return NextResponse.json({
      isActive: false,
      hasSession: false,
      title: challenge.title,
    });
  }

  const rawToken = extractChallengeSessionToken(req);
  if (!rawToken) {
    return NextResponse.json({
      isActive: true,
      hasSession: false,
      title: challenge.title,
      allowRetry: challenge.allowRetry,
    });
  }

  const decoded = verifyChallengeSessionToken(rawToken);
  if (!decoded || decoded.uniqueCode !== uniqueCode) {
    return NextResponse.json({
      isActive: true,
      hasSession: false,
      title: challenge.title,
      allowRetry: challenge.allowRetry,
    });
  }

  const storedSession = db.sessions[decoded.sessionId];
  if (
    storedSession &&
    new Date(storedSession.expiresAt).getTime() <= Date.now()
  ) {
    return NextResponse.json({
      isActive: true,
      hasSession: false,
      title: challenge.title,
      allowRetry: challenge.allowRetry,
    });
  }

  const sessionStatus = storedSession?.status ?? decoded.status;
  const currentClueNumber =
    storedSession?.currentClueNumber ?? decoded.currentClueNumber;

  if (!sessionStatus || !currentClueNumber) {
    return NextResponse.json({
      isActive: true,
      hasSession: false,
      title: challenge.title,
      allowRetry: challenge.allowRetry,
    });
  }

  if (sessionStatus === "won") {
    return NextResponse.json({
      isActive: true,
      hasSession: true,
      status: "won",
      person: buildPersonReveal(challenge),
      message: challenge.successMessage,
    });
  }

  if (sessionStatus === "lost") {
    return NextResponse.json({
      isActive: true,
      hasSession: true,
      status: "lost",
      allowRetry: challenge.allowRetry,
      person: buildPersonReveal(challenge),
      message: challenge.failureMessage,
    });
  }

  const clue = challenge.clues.find(
    (c) => c.clueNumber === currentClueNumber
  );

  return NextResponse.json({
    isActive: true,
    hasSession: true,
    status: "in_progress",
    currentClueNumber,
    totalClues: 3,
    clue: clue
      ? { clueNumber: clue.clueNumber, clueText: clue.clueText }
      : undefined,
  });
}
