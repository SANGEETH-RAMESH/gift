import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { signAdminToken, verifyAdminCredentials } from "@/server/auth";
import { checkRateLimit, getClientKey } from "@/server/rateLimit";
import { serverLoginSchema } from "@/server/validators";

export async function POST(req: NextRequest) {
  try {
    const rate = checkRateLimit(
      getClientKey(req, "admin_login"),
      30,
      15 * 60 * 1000
    );
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email, password } = serverLoginSchema.parse(body);

    const admin = verifyAdminCredentials(email, password);
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = signAdminToken(admin);
    const response = NextResponse.json({ token, admin });

    response.cookies.set("admin_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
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
      { error: "Invalid login request" },
      { status: 400 }
    );
  }
}
