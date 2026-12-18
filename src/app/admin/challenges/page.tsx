"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Edit,
  Loader2,
  Plus,
  QrCode,
  Search,
  Trash2,
} from "lucide-react";
import {
  deleteAdminChallenge,
  fetchAdminChallenges,
  toggleAdminChallengeStatus,
} from "@/lib/api";
import { resolveImageUrl } from "@/lib/utils";
import { Challenge } from "@/types";
import { QrPreviewModal } from "@/components/admin/QrPreviewModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "disabled"
  >("all");
  const [previewChallenge, setPreviewChallenge] = useState<Challenge | null>(
    null
  );
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadChallenges = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminChallenges({
        search: search.trim() || undefined,
        status: statusFilter,
      });
      setChallenges(res.challenges);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadChallenges();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadChallenges]);

  async function handleToggleStatus(challenge: Challenge, nextState: boolean) {
    setTogglingId(challenge._id);
    try {
      await toggleAdminChallengeStatus(challenge._id, nextState);
      setChallenges((prev) =>
        prev.map((item) =>
          item._id === challenge._id ? { ...item, isActive: nextState } : item
        )
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(challenge: Challenge) {
    const confirmed = window.confirm(
      `Delete "${challenge.title}"? This will permanently disable its QR code and remove all scan statistics.`
    );
    if (!confirmed) return;

    setDeletingId(challenge._id);
    try {
      await deleteAdminChallenge(challenge._id);
      setChallenges((prev) =>
        prev.filter((item) => item._id !== challenge._id)
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            QR Challenges
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Generate, preview, activate, and track all Secret Santa QR codes.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/challenges/new">
            <Plus className="h-4 w-4" />
            Add Challenge
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-white">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search title, person, or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            {(["all", "active", "disabled"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  statusFilter === tab
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden bg-white">
        {loading ? (
          <div className="flex h-52 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
          </div>
        ) : challenges.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <QrCode className="mb-3 h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-800">
              No matching QR challenges found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search or create a new Secret Santa challenge.
            </p>
            <Button className="mt-4" size="sm" asChild>
              <Link href="/admin/challenges/new">
                <Plus className="h-4 w-4" />
                Add Challenge
              </Link>
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Challenge</TableHead>
                <TableHead>Secret Santa</TableHead>
                <TableHead>Unique Code</TableHead>
                <TableHead>Scans / Solved</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {challenges.map((challenge) => (
                <TableRow key={challenge._id}>
                  <TableCell>
                    <p className="font-semibold text-slate-900">
                      {challenge.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(challenge.createdAt).toLocaleDateString()}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <img
                        src={resolveImageUrl(challenge.personImage)}
                        alt={challenge.personName}
                        className="h-9 w-9 rounded-lg border border-slate-200 object-cover"
                      />
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {challenge.personName}
                        </p>
                        {(challenge.designation || challenge.department) && (
                          <p className="text-xs text-slate-400">
                            {[challenge.designation, challenge.department]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700">
                      {challenge.uniqueCode}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="text-xs">
                      <p className="font-semibold text-slate-800">
                        {challenge.analytics?.totalScans ?? 0} scans
                      </p>
                      <p className="text-slate-500">
                        {challenge.analytics?.successfulAttempts ?? 0} won ·{" "}
                        {challenge.analytics?.failedAttempts ?? 0} failed
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Switch
                        checked={challenge.isActive}
                        disabled={togglingId === challenge._id}
                        onCheckedChange={(checked) =>
                          handleToggleStatus(challenge, checked)
                        }
                      />
                      <Badge
                        variant={challenge.isActive ? "success" : "secondary"}
                      >
                        {challenge.isActive ? "Active" : "Disabled"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewChallenge(challenge)}
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        QR
                      </Button>
                      <Button type="button" variant="outline" size="sm" asChild>
                        <Link href={`/admin/challenges/${challenge._id}`}>
                          <Edit className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={deletingId === challenge._id}
                        onClick={() => handleDelete(challenge)}
                        className="text-slate-400 hover:text-red-600"
                        title="Delete challenge"
                      >
                        {deletingId === challenge._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <QrPreviewModal
        challenge={previewChallenge}
        open={Boolean(previewChallenge)}
        onOpenChange={(open) => {
          if (!open) setPreviewChallenge(null);
        }}
      />
    </div>
  );
}
