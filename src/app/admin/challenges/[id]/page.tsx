"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ScanLine,
  XCircle,
} from "lucide-react";
import { ChallengeForm } from "@/components/admin/ChallengeForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fetchAdminChallengeById, fetchChallengeAnalytics } from "@/lib/api";
import { Challenge, ChallengeAnalyticsSummary } from "@/types";

export default function EditChallengePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [analytics, setAnalytics] = useState<ChallengeAnalyticsSummary | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    Promise.all([fetchAdminChallengeById(id), fetchChallengeAnalytics(id)])
      .then(([challengeRes, analyticsRes]) => {
        setChallenge(challengeRes.challenge);
        setAnalytics(analyticsRes.analytics);
      })
      .catch((err) => {
        setError(err?.message || "Challenge not found");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
      </div>
    );
  }

  if (error || !challenge) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || "Unable to load challenge"}
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/challenges">Back to Challenges</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/challenges" aria-label="Back to challenges">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Edit Challenge
          </h1>
          <p className="text-sm text-slate-500">
            Update clues, expected answers, photo, or view live scan statistics.
          </p>
        </div>
      </div>

      {/* Per-Challenge Analytics Strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="bg-white">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-slate-500">Total Scans</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {analytics?.totalScans ?? 0}
              </p>
            </div>
            <ScanLine className="h-5 w-5 text-blue-600" />
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-slate-500">Successful Solves</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {analytics?.successfulAttempts ?? 0}
              </p>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-slate-500">Failed Attempts</p>
              <p className="mt-1 text-2xl font-bold text-red-700">
                {analytics?.failedAttempts ?? 0}
              </p>
            </div>
            <XCircle className="h-5 w-5 text-red-600" />
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Solve Rate</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {analytics?.successRate ?? 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      <ChallengeForm mode="edit" initialChallenge={challenge} />
    </div>
  );
}
