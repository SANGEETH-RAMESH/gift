"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ChallengeForm } from "@/components/admin/ChallengeForm";
import { Button } from "@/components/ui/button";

export default function NewChallengePage() {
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
            Create QR Challenge
          </h1>
          <p className="text-sm text-slate-500">
            Configure the Secret Santa person, three clues, and customize your QR
            code.
          </p>
        </div>
      </div>

      <ChallengeForm mode="create" />
    </div>
  );
}
