"use client";

import React, { useEffect, useState } from "react";
import { Bell, Loader2, Search } from "lucide-react";
import { ChallengeFlow } from "@/components/challenge/ChallengeFlow";
import { ChristmasBackdrop } from "@/components/challenge/ChristmasBackdrop";
import {
  FestiveCard,
  SantaHatIcon,
  SparkleIcon,
} from "@/components/challenge/FestiveCard";

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [featuredCode, setFeaturedCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/challenges/featured", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { hasActive?: boolean; uniqueCode?: string }) => {
        if (!active) return;
        if (data.hasActive && data.uniqueCode) {
          setFeaturedCode(data.uniqueCode);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <ChristmasBackdrop>
        <div className="flex flex-col items-center gap-3 text-amber-100">
          <Loader2 className="h-8 w-8 animate-spin text-amber-300" />
          <p className="text-sm font-medium">Unwrapping your mystery...</p>
        </div>
      </ChristmasBackdrop>
    );
  }

  if (featuredCode) {
    return <ChallengeFlow uniqueCode={featuredCode} />;
  }

  return (
    <ChristmasBackdrop>
      <FestiveCard className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6ead5] px-3.5 py-1 text-xs font-semibold text-[#0b3b22]">
          <Bell className="h-3.5 w-3.5" />
          Christmas Mystery
        </span>

        <div className="relative mt-5 flex items-center justify-center gap-2">
          <SparkleIcon className="h-6 w-6 shrink-0" />
          <h1 className="relative inline-block font-display text-[2.25rem] font-extrabold leading-none tracking-tight text-[#0b3b22] sm:text-[2.45rem]">
            Who Am I?
            <SantaHatIcon className="pointer-events-none absolute -right-5 -top-5 rotate-12" />
          </h1>
          <SparkleIcon className="mt-4 h-5 w-5 shrink-0" />
        </div>

        <p className="mx-auto mt-3.5 max-w-[260px] text-[15px] leading-relaxed text-[#3d3731]">
          Someone has left you a little mystery. Can you figure out who?
        </p>

        <div className="mt-5 flex items-center justify-center gap-2.5 rounded-2xl bg-[#e6ead5] px-4 py-3 text-left text-xs text-[#193b26]">
          <Search className="h-4 w-4 shrink-0 text-[#0b3b22]" />
          <span className="leading-snug">
            Check back soon or scan your gift QR code to unlock the clues!
          </span>
        </div>
      </FestiveCard>
    </ChristmasBackdrop>
  );
}
