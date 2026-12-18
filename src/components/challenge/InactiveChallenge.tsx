"use client";

import React from "react";
import { motion } from "framer-motion";
import { Gift, PauseCircle } from "lucide-react";

interface InactiveChallengeProps {
  title?: string;
  message?: string;
}

export function InactiveChallenge({ title, message }: InactiveChallengeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="w-full rounded-3xl border border-amber-300/25 bg-white/95 p-7 text-center text-slate-900 shadow-2xl"
    >
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-4 ring-amber-100">
        <PauseCircle className="h-8 w-8" />
      </div>

      {title && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          <Gift className="h-3.5 w-3.5 text-red-600" />
          {title}
        </span>
      )}

      <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
        This Gift Mystery Is Paused
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        {message ||
          "This Secret Santa QR code is currently inactive. Check back later or ask Santa's Workshop to unwrap it!"}
      </p>

      <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-800">
        🎄 Santa&apos;s elves have temporarily locked this clue trail.
      </div>
    </motion.div>
  );
}
