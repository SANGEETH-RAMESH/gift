import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { getAuthenticatedAdmin } from "@/server/auth";
import { parseChallengeFormOrJson } from "@/server/requestBody";
import {
  generateId,
  generateUniqueChallengeCode,
  readStore,
  StoredChallenge,
  withStoreWrite,
} from "@/server/store";
import { removeUploadedFile, saveUploadedPersonImage } from "@/server/upload";
import { serverChallengeSchema } from "@/server/validators";

export async function GET(req: NextRequest) {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const search = (req.nextUrl.searchParams.get("search") || "")
    .trim()
    .toLowerCase();
  const status = req.nextUrl.searchParams.get("status") || "all";

  const db = readStore();
  let items = [...db.challenges];

  if (status === "active") {
    items = items.filter((c) => c.isActive);
  } else if (status === "disabled") {
    items = items.filter((c) => !c.isActive);
  }

  if (search) {
    items = items.filter(
      (c) =>
        c.title.toLowerCase().includes(search) ||
        c.personName.toLowerCase().includes(search) ||
        c.uniqueCode.toLowerCase().includes(search)
    );
  }

  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const challenges = items.map((c) => {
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

  return NextResponse.json({ challenges });
}

export async function POST(req: NextRequest) {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  let savedImagePath: string | null = null;

  try {
    const { fields, imageFile } = await parseChallengeFormOrJson(req);
    const parsed = serverChallengeSchema.parse(fields);

    if (imageFile) {
      savedImagePath = await saveUploadedPersonImage(imageFile);
    }

    const personImage = savedImagePath || parsed.personImage;
    if (!personImage) {
      return NextResponse.json(
        { error: "Person's photograph is required" },
        { status: 400 }
      );
    }

    const result = await withStoreWrite((db) => {
      const existingCodes = new Set(db.challenges.map((c) => c.uniqueCode));
      const uniqueCode =
        parsed.uniqueCode || generateUniqueChallengeCode(existingCodes);

      if (existingCodes.has(uniqueCode)) {
        throw new Error("DUPLICATE_CODE");
      }

      const now = new Date().toISOString();
      const challenge: StoredChallenge = {
        _id: generateId(),
        title: parsed.title,
        uniqueCode,
        isActive: parsed.isActive,
        personName: parsed.personName,
        personImage,
        designation: parsed.designation || "",
        department: parsed.department || "",
        expectedAnswer: parsed.expectedAnswer,
        clues: parsed.clues,
        successMessage: parsed.successMessage,
        failureMessage: parsed.failureMessage,
        allowRetry: parsed.allowRetry,
        qrSettings: parsed.qrSettings,
        createdAt: now,
        updatedAt: now,
      };

      const analytics = {
        challengeId: challenge._id,
        totalScans: 0,
        successfulAttempts: 0,
        failedAttempts: 0,
        createdAt: now,
      };

      db.challenges.push(challenge);
      db.analytics[challenge._id] = analytics;

      return { challenge, analytics };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (savedImagePath) {
      removeUploadedFile(savedImagePath);
    }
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
    if (err instanceof Error && err.message === "DUPLICATE_CODE") {
      return NextResponse.json(
        { error: "A challenge with this unique code already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create challenge",
      },
      { status: 400 }
    );
  }
}
