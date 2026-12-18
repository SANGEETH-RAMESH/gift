import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  extractChallengeSessionToken,
  verifyChallengeSessionToken,
} from "@/server/auth";
import { isAnswerMatch } from "@/server/answerMatch";
import { checkRateLimit, getClientKey } from "@/server/rateLimit";
import { StoredChallenge, withStoreWrite } from "@/server/store";
import { serverAnswerSchema } from "@/server/validators";

function buildPersonReveal(challenge: StoredChallenge) {
  return {
    name: challenge.personName,
    image: challenge.personImage,
    designation: challenge.designation || "",
    department: challenge.department || "",
  };
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ uniqueCode: string }> }
) {
  const rate = checkRateLimit(
    getClientKey(req, "challenge_answer"),
    25,
    60 * 1000
  );
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Too many answer attempts. Please wait a moment and try again.",
      },
      { status: 429 }
    );
  }

  try {
    const { uniqueCode } = await context.params;
    const rawToken = extractChallengeSessionToken(req);

    if (!rawToken) {
      return NextResponse.json(
        { error: "Challenge session missing. Please start the challenge first." },
        { status: 401 }
      );
    }

    const decoded = verifyChallengeSessionToken(rawToken);
    if (!decoded) {
      return NextResponse.json(
        { error: "Invalid or expired challenge session" },
        { status: 401 }
      );
    }

    if (decoded.uniqueCode !== uniqueCode) {
      return NextResponse.json(
        { error: "Session does not match this challenge" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { answer, clueNumber } = serverAnswerSchema.parse(body);

    const outcome = await withStoreWrite((db) => {
      const challenge = db.challenges.find((c) => c.uniqueCode === uniqueCode);
      if (!challenge) {
        return { status: 404, body: { error: "Secret Santa challenge not found" } };
      }

      if (!challenge.isActive) {
        return {
          status: 403,
          body: {
            error: "This QR challenge is currently disabled.",
            isActive: false,
          },
        };
      }

      const session = db.sessions[decoded.sessionId];
      if (!session || session.uniqueCode !== uniqueCode) {
        return {
          status: 401,
          body: { error: "Challenge session expired. Please start again." },
        };
      }

      if (session.status !== "in_progress") {
        return {
          status: 409,
          body: { error: "This challenge attempt has already been completed." },
        };
      }

      if (
        clueNumber !== undefined &&
        clueNumber !== session.currentClueNumber
      ) {
        return {
          status: 409,
          body: { error: "Cannot skip or replay clues out of sequence." },
        };
      }

      const currentClue = challenge.clues.find(
        (c) => c.clueNumber === session.currentClueNumber
      );
      if (!currentClue) {
        return { status: 500, body: { error: "Clue data not found" } };
      }

      const expectedAnswer =
        challenge.expectedAnswer ||
        currentClue.expectedAnswer ||
        challenge.personName;
      const isCorrect = isAnswerMatch(answer, expectedAnswer);

      session.attemptsCount += 1;

      const stats = db.analytics[challenge._id] || {
        challengeId: challenge._id,
        totalScans: 0,
        successfulAttempts: 0,
        failedAttempts: 0,
        createdAt: new Date().toISOString(),
      };

      if (isCorrect) {
        session.status = "won";
        stats.successfulAttempts += 1;
        db.analytics[challenge._id] = stats;

        return {
          status: 200,
          body: {
            correct: true,
            status: "won",
            solvedOnClue: session.currentClueNumber,
            person: buildPersonReveal(challenge),
            message: challenge.successMessage,
          },
        };
      }

      if (session.currentClueNumber < 3) {
        const nextClueNumber = (session.currentClueNumber + 1) as 2 | 3;
        session.currentClueNumber = nextClueNumber;
        const nextClue = challenge.clues.find(
          (c) => c.clueNumber === nextClueNumber
        );

        return {
          status: 200,
          body: {
            correct: false,
            status: "in_progress",
            currentClueNumber: nextClueNumber,
            totalClues: 3,
            clue: nextClue
              ? { clueNumber: nextClue.clueNumber, clueText: nextClue.clueText }
              : undefined,
          },
        };
      }

      session.status = "lost";
      stats.failedAttempts += 1;
      db.analytics[challenge._id] = stats;

      return {
        status: 200,
        body: {
          correct: false,
          status: "lost",
          allowRetry: challenge.allowRetry,
          person: buildPersonReveal(challenge),
          message: challenge.failureMessage,
        },
      };
    });

    return NextResponse.json(outcome.body, { status: outcome.status });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: err.errors.map((e) => ({
            path: e.path.join("."),
            message: e.message,
          })),
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to verify answer" },
      { status: 500 }
    );
  }
}
