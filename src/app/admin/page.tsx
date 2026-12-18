"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Loader2,
  Plus,
  QrCode,
  ScanLine,
  ShieldCheck,
  ShieldOff,
  Trophy,
} from "lucide-react";
import { fetchAdminDashboard } from "@/lib/api";
import { resolveImageUrl } from "@/lib/utils";
import { Challenge, DashboardOverview } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [recentChallenges, setRecentChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminDashboard()
      .then((res) => {
        setOverview(res.overview);
        setRecentChallenges(res.recentChallenges);
      })
      .catch((err) => {
        setError(err?.message || "Failed to load dashboard overview");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const statCards = [
    {
      label: "Total QR Codes",
      value: overview?.totalQrCodes ?? 0,
      icon: QrCode,
      tint: "bg-slate-100 text-slate-700",
    },
    {
      label: "Active QR Codes",
      value: overview?.activeQrCodes ?? 0,
      icon: ShieldCheck,
      tint: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Disabled QR Codes",
      value: overview?.disabledQrCodes ?? 0,
      icon: ShieldOff,
      tint: "bg-amber-50 text-amber-700",
    },
    {
      label: "Total Scans",
      value: overview?.totalScans ?? 0,
      icon: ScanLine,
      tint: "bg-blue-50 text-blue-700",
    },
    {
      label: "Successful Challenges",
      value: overview?.totalSuccessfulChallenges ?? 0,
      icon: Trophy,
      tint: "bg-red-50 text-red-700",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor Secret Santa QR challenges, scans, and reveal outcomes.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/challenges/new">
            <Plus className="h-4 w-4" />
            Add Challenge
          </Link>
        </Button>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tint}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent QR Challenges */}
      <Card className="bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent QR Challenges</CardTitle>
            <p className="mt-1 text-xs text-slate-500">
              Latest challenges created in your workspace.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/challenges">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentChallenges.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-12 text-center">
              <QrCode className="mb-3 h-9 w-9 text-slate-300" />
              <p className="text-sm font-medium text-slate-700">
                No QR challenges created yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Create your first Secret Santa challenge to generate a QR code.
              </p>
              <Button className="mt-4" size="sm" asChild>
                <Link href="/admin/challenges/new">
                  <Plus className="h-4 w-4" />
                  Create First Challenge
                </Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentChallenges.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={resolveImageUrl(item.personImage)}
                      alt={item.personName}
                      className="h-11 w-11 rounded-xl border border-slate-200 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        Secret Santa: {item.personName} ·{" "}
                        <span className="font-mono">{item.uniqueCode}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="hidden text-right text-xs sm:block">
                      <p className="font-semibold text-slate-800">
                        {item.analytics?.totalScans ?? 0} scans
                      </p>
                      <p className="text-emerald-600 flex items-center justify-end gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        {item.analytics?.successfulAttempts ?? 0} solved
                      </p>
                    </div>
                    <Badge variant={item.isActive ? "success" : "secondary"}>
                      {item.isActive ? "Active" : "Disabled"}
                    </Badge>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/admin/challenges/${item._id}`}>
                        <Eye className="h-4 w-4" />
                        Manage
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
