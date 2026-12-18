import crypto from "crypto";
import { NextRequest } from "next/server";
import { AdminUser } from "@/types";

const DEFAULT_ADMIN_EMAIL = "sangeeth.mentormerlin@gmail.com";
const DEFAULT_ADMIN_PASSWORD = "CRCS@1729";
const DEFAULT_ADMIN_NAME = "Sangeeth";

function getJwtSecret(): string {
  return (
    process.env.JWT_SECRET ||
    "secret-santa-frontend-jwt-key-change-in-production-2026"
  );
}

export function getAdminConfig() {
  return {
    id: "admin-1",
    name: process.env.ADMIN_NAME || DEFAULT_ADMIN_NAME,
    email: (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).toLowerCase(),
    password: process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD,
    role: "superadmin" as const,
  };
}

export function verifyAdminCredentials(
  email: string,
  password: string
): AdminUser | null {
  const admin = getAdminConfig();
  const normalizedEmail = email.trim().toLowerCase();

  const emailBufA = Buffer.from(normalizedEmail, "utf8");
  const emailBufB = Buffer.from(admin.email, "utf8");
  const emailMatch =
    emailBufA.length === emailBufB.length &&
    crypto.timingSafeEqual(emailBufA, emailBufB);

  const passBufA = Buffer.from(password, "utf8");
  const passBufB = Buffer.from(admin.password, "utf8");
  const passMatch =
    passBufA.length === passBufB.length &&
    crypto.timingSafeEqual(passBufA, passBufB);

  if (!emailMatch || !passMatch) {
    return null;
  }

  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };
}

interface BaseJwtPayload {
  exp: number;
  iat: number;
}

export interface AdminTokenPayload extends BaseJwtPayload {
  type: "admin";
  adminId: string;
  email: string;
  name: string;
  role: "admin" | "superadmin";
}

export interface ChallengeSessionPayload extends BaseJwtPayload {
  type: "challenge_session";
  sessionId: string;
  uniqueCode: string;
  currentClueNumber?: 1 | 2 | 3;
  status?: "in_progress" | "won" | "lost";
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}

function signJwt<T extends Record<string, unknown>>(
  payload: T,
  ttlSeconds: number
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${header}.${body}`;
  const sig = base64UrlEncode(
    crypto.createHmac("sha256", getJwtSecret()).update(data).digest()
  );
  return `${data}.${sig}`;
}

function verifyJwt<T extends BaseJwtPayload>(token: string): T | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [header, body, sig] = parts;
    const data = `${header}.${body}`;
    const expectedSig = base64UrlEncode(
      crypto.createHmac("sha256", getJwtSecret()).update(data).digest()
    );

    const sigBufA = Buffer.from(sig, "utf8");
    const sigBufB = Buffer.from(expectedSig, "utf8");
    if (
      sigBufA.length !== sigBufB.length ||
      !crypto.timingSafeEqual(sigBufA, sigBufB)
    ) {
      return null;
    }

    const parsed = JSON.parse(base64UrlDecode(body)) as T;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function signAdminToken(admin: AdminUser): string {
  return signJwt(
    {
      type: "admin",
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    },
    7 * 24 * 60 * 60
  );
}

export function getAuthenticatedAdmin(req: NextRequest): AdminUser | null {
  const authHeader = req.headers.get("authorization");
  const bearer =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;
  const cookieToken = req.cookies.get("admin_token")?.value;
  const token = bearer || cookieToken;
  if (!token) return null;

  const decoded = verifyJwt<AdminTokenPayload>(token);
  if (!decoded || decoded.type !== "admin") return null;

  const currentAdmin = getAdminConfig();
  if (decoded.email !== currentAdmin.email) return null;

  return {
    id: decoded.adminId,
    name: currentAdmin.name,
    email: currentAdmin.email,
    role: currentAdmin.role,
  };
}

export function signChallengeSessionToken(
  sessionId: string,
  uniqueCode: string,
  currentClueNumber: 1 | 2 | 3 = 1,
  status: "in_progress" | "won" | "lost" = "in_progress"
): string {
  return signJwt(
    {
      type: "challenge_session",
      sessionId,
      uniqueCode,
      currentClueNumber,
      status,
    },
    30 * 24 * 60 * 60
  );
}

export function extractChallengeSessionToken(req: NextRequest): string | null {
  const headerToken = req.headers.get("x-challenge-session")?.trim();
  return headerToken || null;
}

export function verifyChallengeSessionToken(
  token: string
): ChallengeSessionPayload | null {
  const decoded = verifyJwt<ChallengeSessionPayload>(token);
  if (
    !decoded ||
    decoded.type !== "challenge_session" ||
    !decoded.sessionId ||
    !decoded.uniqueCode
  ) {
    return null;
  }
  return decoded;
}
