import crypto from "crypto";
import fs from "fs";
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

const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function emptyDb(): DatabaseShape {
  return {
    challenges: [],
    analytics: {},
    sessions: {},
  };
}

function readDb(): DatabaseShape {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return emptyDb();
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<DatabaseShape>;
    return {
      challenges: Array.isArray(parsed.challenges) ? parsed.challenges : [],
      analytics: parsed.analytics || {},
      sessions: parsed.sessions || {},
    };
  } catch {
    return emptyDb();
  }
}

function writeDb(db: DatabaseShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  // Prune expired sessions on write
  const now = Date.now();
  for (const [id, session] of Object.entries(db.sessions)) {
    if (new Date(session.expiresAt).getTime() <= now) {
      delete db.sessions[id];
    }
  }
  const tmpPath = `${DB_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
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
