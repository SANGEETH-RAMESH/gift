import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { getAuthenticatedAdmin } from "@/server/auth";
import { parseChallengeFormOrJson } from "@/server/requestBody";
import { readStore, withStoreWrite } from "@/server/store";
import { removeUploadedFile, saveUploadedPersonImage } from "@/server/upload";
import { serverChallengeSchema } from "@/server/validators";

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

  const analytics = db.analytics[challenge._id] || {
    challengeId: challenge._id,
    totalScans: 0,
    successfulAttempts: 0,
    failedAttempts: 0,
  };

  return NextResponse.json({
    challenge: {
      ...challenge,
      expectedAnswer:
        challenge.expectedAnswer ||
        challenge.clues?.[0]?.expectedAnswer ||
        challenge.personName,
    },
    analytics,
  });
}

export async function PUT(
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
  let savedImagePath: string | null = null;
  let oldImageToDelete: string | null = null;

  try {
    const { fields, imageFile } = await parseChallengeFormOrJson(req);
    const parsed = serverChallengeSchema.parse(fields);

    if (imageFile) {
      savedImagePath = await saveUploadedPersonImage(imageFile);
    }

    const result = await withStoreWrite((db) => {
      const idx = db.challenges.findIndex((c) => c._id === id);
      if (idx === -1) {
        throw new Error("NOT_FOUND");
      }

      const existing = db.challenges[idx];
      const nextCode = parsed.uniqueCode || existing.uniqueCode;

      if (
        nextCode !== existing.uniqueCode &&
        db.challenges.some((c) => c.uniqueCode === nextCode && c._id !== id)
      ) {
        throw new Error("DUPLICATE_CODE");
      }

      const newImage =
        savedImagePath || parsed.personImage || existing.personImage;

      if (savedImagePath && existing.personImage !== savedImagePath) {
        oldImageToDelete = existing.personImage;
      }

      const updated = {
        ...existing,
        title: parsed.title,
        uniqueCode: nextCode,
        isActive: parsed.isActive,
        personName: parsed.personName,
        personImage: newImage,
        designation: parsed.designation || "",
        department: parsed.department || "",
        expectedAnswer: parsed.expectedAnswer,
        clues: parsed.clues,
        successMessage: parsed.successMessage,
        failureMessage: parsed.failureMessage,
        allowRetry: parsed.allowRetry,
        qrSettings: parsed.qrSettings,
        updatedAt: new Date().toISOString(),
      };

      db.challenges[idx] = updated;

      return {
        challenge: updated,
        analytics: db.analytics[updated._id] || {
          challengeId: updated._id,
          totalScans: 0,
          successfulAttempts: 0,
          failedAttempts: 0,
        },
      };
    });

    if (oldImageToDelete) {
      removeUploadedFile(oldImageToDelete);
    }

    return NextResponse.json(result);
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
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }
    if (err instanceof Error && err.message === "DUPLICATE_CODE") {
      return NextResponse.json(
        { error: "Unique code already in use" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update challenge",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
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
  let imageToRemove: string | null = null;

  try {
    await withStoreWrite((db) => {
      const idx = db.challenges.findIndex((c) => c._id === id);
      if (idx === -1) {
        throw new Error("NOT_FOUND");
      }

      const [deleted] = db.challenges.splice(idx, 1);
      imageToRemove = deleted.personImage;
      delete db.analytics[deleted._id];

      for (const [sid, session] of Object.entries(db.sessions)) {
        if (session.challengeId === deleted._id) {
          delete db.sessions[sid];
        }
      }
    });

    if (imageToRemove) {
      removeUploadedFile(imageToRemove);
    }

    return NextResponse.json({ message: "Challenge deleted successfully" });
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Failed to delete challenge" },
      { status: 500 }
    );
  }
}
