import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";

const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
const TMP_UPLOADS_DIR = path.join(os.tmpdir(), "secret-santa-uploads");
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export function validateImageMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 4) return false;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true;
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return true;
  }

  return false;
}

export async function saveUploadedPersonImage(file: File): Promise<string> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Image size must be 5MB or less");
  }

  const ext = path.extname(file.name).toLowerCase();
  const mime = file.type.toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(mime)) {
    throw new Error("Only JPG, PNG, and WebP images are allowed");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!validateImageMagicBytes(buffer)) {
    throw new Error(
      "Uploaded file content is not a valid JPG, PNG, or WebP image"
    );
  }

  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;

  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
    return `/uploads/${filename}`;
  } catch {
    // On read-only serverless environments (e.g. Vercel), store inline data URL so all instances can serve it
    const contentType =
      ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return `data:${contentType};base64,${buffer.toString("base64")}`;
  }
}

export function removeUploadedFile(relativeImagePath: string): void {
  if (!relativeImagePath || !relativeImagePath.startsWith("/uploads/")) {
    return;
  }
  const filename = path.basename(relativeImagePath);
  for (const dir of [UPLOADS_DIR, TMP_UPLOADS_DIR]) {
    const fullPath = path.join(dir, filename);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

export function readUploadedImage(filename: string): {
  buffer: Buffer;
  contentType: string;
} | null {
  const safeName = path.basename(filename);

  for (const dir of [UPLOADS_DIR, TMP_UPLOADS_DIR]) {
    const fullPath = path.join(dir, safeName);
    if (fs.existsSync(fullPath)) {
      const ext = path.extname(safeName).toLowerCase();
      const contentType =
        ext === ".png"
          ? "image/png"
          : ext === ".webp"
          ? "image/webp"
          : "image/jpeg";

      return {
        buffer: fs.readFileSync(fullPath),
        contentType,
      };
    }
  }

  return null;
}
