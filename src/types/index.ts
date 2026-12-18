export interface Clue {
  clueNumber: 1 | 2 | 3;
  clueText: string;
  expectedAnswer?: string;
}

export interface QrSettings {
  foregroundColor: string;
  backgroundColor: string;
}

export interface ChallengeAnalyticsSummary {
  totalScans: number;
  successfulAttempts: number;
  failedAttempts: number;
  completedAttempts?: number;
  successRate?: number;
}

export interface Challenge {
  _id: string;
  title: string;
  uniqueCode: string;
  isActive: boolean;
  personName: string;
  personImage: string;
  designation?: string;
  department?: string;
  expectedAnswer: string;
  clues: Clue[];
  successMessage: string;
  failureMessage: string;
  allowRetry: boolean;
  qrSettings: QrSettings;
  createdAt: string;
  updatedAt: string;
  analytics?: ChallengeAnalyticsSummary;
}

export interface DashboardOverview {
  totalQrCodes: number;
  activeQrCodes: number;
  disabledQrCodes: number;
  totalScans: number;
  totalSuccessfulChallenges: number;
  totalFailedChallenges: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "superadmin";
}

export interface PublicChallengeMeta {
  uniqueCode: string;
  title: string;
  isActive: boolean;
  allowRetry?: boolean;
  message?: string;
}

export interface PublicClue {
  clueNumber: 1 | 2 | 3;
  clueText: string;
}

export interface RevealedPerson {
  name: string;
  image: string;
  designation?: string;
  department?: string;
}
