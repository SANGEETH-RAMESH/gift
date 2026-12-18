import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { Clue, QrSettings } from "@/types";

export interface StoredChallenge {
  _id: string;
  title: string;
  uniqueCode: string;
  isActive: boolean;
  personName: string;
  personImage: string;
  designation: string;
  department: string;
  expectedAnswer?: string;
  clues: Clue[];
  successMessage: string;
  failureMessage: string;
  allowRetry: boolean;
  qrSettings: QrSettings;
  createdAt: string;
  updatedAt: string;
}

export interface StoredAnalytics {
  challengeId: string;
  totalScans: number;
  successfulAttempts: number;
  failedAttempts: number;
  createdAt: string;
}

export interface StoredSession {
  sessionId: string;
  challengeId: string;
  uniqueCode: string;
  currentClueNumber: 1 | 2 | 3;
  status: "in_progress" | "won" | "lost";
  attemptsCount: number;
  expiresAt: string;
  createdAt: string;
}

interface DatabaseShape {
  challenges: StoredChallenge[];
  analytics: Record<string, StoredAnalytics>;
  sessions: Record<string, StoredSession>;
}

const BUNDLED_DATA_DIR = path.resolve(process.cwd(), "data");
const BUNDLED_DB_PATH = path.join(BUNDLED_DATA_DIR, "db.json");

const TMP_DATA_DIR = path.join(os.tmpdir(), "secret-santa-data");
const TMP_DB_PATH = path.join(TMP_DATA_DIR, "db.json");

function emptyDb(): DatabaseShape {
  return {
    challenges: [],
    analytics: {},
    sessions: {},
  };
}

function readJsonAt(filePath: string): DatabaseShape | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<DatabaseShape>;
    return {
      challenges: Array.isArray(parsed.challenges) ? parsed.challenges : [],
      analytics: parsed.analytics || {},
      sessions: parsed.sessions || {},
    };
  } catch {
    return null;
  }
}

function readDb(): DatabaseShape {
  // Prefer /tmp copy if serverless runtime previously wrote updates there
  const tmpData = readJsonAt(TMP_DB_PATH);
  if (tmpData) return tmpData;

  const bundledData = readJsonAt(BUNDLED_DB_PATH);
  if (bundledData) return bundledData;

  return emptyDb();
}

function writeJsonAtomic(dir: string, filePath: string, db: DatabaseShape): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpFile = `${filePath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpFile, filePath);
}

function writeDb(db: DatabaseShape): void {
  const now = Date.now();
  for (const [id, session] of Object.entries(db.sessions)) {
    if (new Date(session.expiresAt).getTime() <= now) {
      delete db.sessions[id];
    }
  }

  try {
    writeJsonAtomic(BUNDLED_DATA_DIR, BUNDLED_DB_PATH, db);
  } catch {
    // Vercel/serverless deployments have read-only process.cwd(); fall back to os.tmpdir()
    try {
      writeJsonAtomic(TMP_DATA_DIR, TMP_DB_PATH, db);
    } catch {
      // Ignore write failures if filesystem is strictly immutable
    }
  }
}

let writeQueue = Promise.resolve();

export function withStoreWrite<T>(
  mutator: (db: DatabaseShape) => T | Promise<T>
): Promise<T> {
  const task = writeQueue.then(async () => {
    const db = readDb();
    const result = await mutator(db);
    writeDb(db);
    return result;
  });
  writeQueue = task.then(
    () => undefined,
    () => undefined
  );
  return task;
}

export function readStore(): DatabaseShape {
  return readDb();
}

export function generateId(): string {
  return crypto.randomBytes(12).toString("hex");
}

export function generateUniqueChallengeCode(existingCodes: Set<string>): string {
  for (let i = 0; i < 8; i++) {
    const candidate = `santa-${crypto.randomBytes(4).toString("hex")}`;
    if (!existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `santa-${Date.now().toString(36)}`;
}
