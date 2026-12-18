import {
  AdminUser,
  Challenge,
  ChallengeAnalyticsSummary,
  DashboardOverview,
  PublicChallengeMeta,
  PublicClue,
  RevealedPerson,
} from "@/types";

const ADMIN_TOKEN_KEY = "santa_admin_token";

export function getStoredAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setStoredAdminToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

function getChallengeSessionKey(uniqueCode: string): string {
  return `santa_challenge_session_${uniqueCode}`;
}

export function getChallengeSessionToken(uniqueCode: string): string | null {
  if (typeof window === "undefined") return null;
  const key = getChallengeSessionKey(uniqueCode);
  return window.localStorage.getItem(key);
}

export function setChallengeSessionToken(
  uniqueCode: string,
  token: string | null
): void {
  if (typeof window === "undefined") return;
  const key = getChallengeSessionKey(uniqueCode);
  if (token) {
    window.localStorage.setItem(key, token);
  } else {
    window.localStorage.removeItem(key);
  }
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  {
    adminAuth = false,
    challengeCode,
  }: { adminAuth?: boolean; challengeCode?: string } = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (adminAuth) {
    const token = getStoredAdminToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  if (challengeCode) {
    const sessionToken = getChallengeSessionToken(challengeCode);
    if (sessionToken) {
      headers.set("x-challenge-session", sessionToken);
    }
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && adminAuth) {
      setStoredAdminToken(null);
    }
    throw new ApiError(
      res.status,
      data.error || "Something went wrong",
      data.details
    );
  }

  return data as T;
}

// Admin APIs
export async function adminLogin(email: string, password: string) {
  const data = await request<{ token: string; admin: AdminUser }>(
    "/api/admin/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }
  );
  setStoredAdminToken(data.token);
  return data;
}

export async function adminLogout() {
  try {
    await request("/api/admin/logout", { method: "POST" }, { adminAuth: true });
  } finally {
    setStoredAdminToken(null);
  }
}

export async function fetchAdminMe() {
  return request<{ admin: AdminUser }>("/api/admin/me", {}, { adminAuth: true });
}

export async function fetchAdminDashboard() {
  return request<{
    overview: DashboardOverview;
    recentChallenges: Challenge[];
  }>("/api/admin/dashboard", {}, { adminAuth: true });
}

export async function fetchAdminChallenges(params?: {
  search?: string;
  status?: "all" | "active" | "disabled";
}) {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.status) query.set("status", params.status);
  const qs = query.toString();
  return request<{ challenges: Challenge[] }>(
    `/api/admin/challenges${qs ? `?${qs}` : ""}`,
    {},
    { adminAuth: true }
  );
}

export async function fetchAdminChallengeById(id: string) {
  return request<{
    challenge: Challenge;
    analytics: ChallengeAnalyticsSummary;
  }>(`/api/admin/challenges/${id}`, {}, { adminAuth: true });
}

export async function createAdminChallenge(formData: FormData) {
  return request<{
    challenge: Challenge;
    analytics: ChallengeAnalyticsSummary;
  }>(
    "/api/admin/challenges",
    {
      method: "POST",
      body: formData,
    },
    { adminAuth: true }
  );
}

export async function updateAdminChallenge(id: string, formData: FormData) {
  return request<{
    challenge: Challenge;
    analytics: ChallengeAnalyticsSummary;
  }>(
    `/api/admin/challenges/${id}`,
    {
      method: "PUT",
      body: formData,
    },
    { adminAuth: true }
  );
}

export async function deleteAdminChallenge(id: string) {
  return request<{ message: string }>(
    `/api/admin/challenges/${id}`,
    { method: "DELETE" },
    { adminAuth: true }
  );
}

export async function toggleAdminChallengeStatus(id: string, isActive: boolean) {
  return request<{ challenge: Challenge }>(
    `/api/admin/challenges/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    },
    { adminAuth: true }
  );
}

export async function fetchChallengeAnalytics(id: string) {
  return request<{
    challenge: Pick<
      Challenge,
      "_id" | "title" | "uniqueCode" | "isActive" | "personName" | "createdAt"
    >;
    analytics: ChallengeAnalyticsSummary;
  }>(`/api/admin/challenges/${id}/analytics`, {}, { adminAuth: true });
}

// Public User Portal APIs
export async function fetchPublicChallenge(uniqueCode: string, track = true) {
  return request<PublicChallengeMeta>(
    `/api/challenges/${encodeURIComponent(uniqueCode)}${track ? "" : "?track=false"}`
  );
}

export interface ChallengeStatusResponse {
  isActive: boolean;
  hasSession: boolean;
  title?: string;
  allowRetry?: boolean;
  status?: "in_progress" | "won" | "lost";
  currentClueNumber?: 1 | 2 | 3;
  totalClues?: number;
  clue?: PublicClue;
  person?: RevealedPerson;
  message?: string;
}

export async function fetchChallengeStatus(uniqueCode: string) {
  return request<ChallengeStatusResponse>(
    `/api/challenges/${encodeURIComponent(uniqueCode)}/status`,
    {},
    { challengeCode: uniqueCode }
  );
}

export interface StartChallengeResponse {
  sessionToken: string;
  status: "in_progress";
  currentClueNumber: 1 | 2 | 3;
  totalClues: number;
  clue: PublicClue;
}

export async function startChallenge(uniqueCode: string, reset = false) {
  const data = await request<StartChallengeResponse>(
    `/api/challenges/${encodeURIComponent(uniqueCode)}/start`,
    {
      method: "POST",
      body: JSON.stringify({ reset }),
    },
    { challengeCode: uniqueCode }
  );
  if (data.sessionToken) {
    setChallengeSessionToken(uniqueCode, data.sessionToken);
  }
  return data;
}

export interface SubmitAnswerResponse {
  correct: boolean;
  status: "in_progress" | "won" | "lost";
  sessionToken?: string;
  solvedOnClue?: number;
  currentClueNumber?: 1 | 2 | 3;
  totalClues?: number;
  clue?: PublicClue;
  person?: RevealedPerson;
  message?: string;
  allowRetry?: boolean;
}

export async function submitChallengeAnswer(
  uniqueCode: string,
  answer: string,
  clueNumber: 1 | 2 | 3
) {
  const data = await request<SubmitAnswerResponse>(
    `/api/challenges/${encodeURIComponent(uniqueCode)}/answer`,
    {
      method: "POST",
      body: JSON.stringify({ answer, clueNumber }),
    },
    { challengeCode: uniqueCode }
  );
  if (data.sessionToken) {
    setChallengeSessionToken(uniqueCode, data.sessionToken);
  }
  return data;
}
