import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { getAuthenticatedAdmin } from "@/server/auth";
import { withStoreWrite } from "@/server/store";
import { serverStatusSchema } from "@/server/validators";

export async function PATCH(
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

  try {
    const { id } = await context.params;
    const body = await req.json();
    const { isActive } = serverStatusSchema.parse(body);

    const updated = await withStoreWrite((db) => {
      const challenge = db.challenges.find((c) => c._id === id);
      if (!challenge) {
        throw new Error("NOT_FOUND");
      }
      challenge.isActive = isActive;
      challenge.updatedAt = new Date().toISOString();
      return challenge;
    });

    return NextResponse.json({ challenge: updated });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to update challenge status" },
      { status: 500 }
    );
  }
}
