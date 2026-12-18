"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Gift, Lock, QrCode, Sparkles } from "lucide-react";
import { ChristmasBackdrop } from "@/components/challenge/ChristmasBackdrop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function HomePage() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function handleOpenCode(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    router.push(`/challenge/${encodeURIComponent(trimmed)}`);
  }

  return (
    <ChristmasBackdrop>
      <div className="w-full rounded-3xl border border-amber-300/35 bg-white/95 p-7 text-center text-slate-900 shadow-2xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-950 text-amber-300 shadow-lg">
          <Gift className="h-8 w-8" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
          <Sparkles className="h-3.5 w-3.5" />
          Secret Santa QR Platform
        </span>

        <h1 className="mt-4 font-display text-3xl font-bold text-emerald-950">
          Secret Santa – Who Am I? 🎄
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          Scan the QR code on your Secret Santa gift with your phone camera, or
          enter your challenge code below to start guessing!
        </p>

        <form onSubmit={handleOpenCode} className="mt-6 space-y-2.5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <QrCode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Enter challenge code (e.g. santa-xxxx)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="h-11 pl-9 font-mono text-xs"
              />
            </div>
            <Button
              type="submit"
              className="h-11 bg-red-700 px-4 text-white hover:bg-red-800"
            >
              Go
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>

        <div className="mt-7 border-t border-slate-100 pt-5">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-emerald-800"
          >
            <Lock className="h-3.5 w-3.5" />
            Admin Dashboard
          </Link>
        </div>
      </div>
    </ChristmasBackdrop>
  );
}
