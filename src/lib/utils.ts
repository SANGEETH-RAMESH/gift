import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getAppOrigin(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export function buildChallengeUrl(uniqueCode: string): string {
  const base = getAppOrigin().replace(/\/$/, "");
  return `${base}/challenge/${uniqueCode}`;
}

export function resolveImageUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("blob:") || path.startsWith("data:")) {
    return path;
  }
  // Relative /uploads/... path is proxied via next.config.ts rewrites
  return path.startsWith("/") ? path : `/${path}`;
}
