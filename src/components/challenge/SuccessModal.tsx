"use client";

import React from "react";
import { motion } from "framer-motion";
import { PartyPopper, Sparkles } from "lucide-react";
import { resolveImageUrl } from "@/lib/utils";
import { RevealedPerson } from "@/types";

interface SuccessModalProps {
  person: RevealedPerson;
  message: string;
  solvedOnClue?: number;
}

export function SuccessModal({
  person,
  message,
  solvedOnClue,
}: SuccessModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="relative w-full overflow-hidden rounded-3xl border-2 border-amber-300/70 bg-white p-7 text-center text-slate-900 shadow-2xl"
    >
      {/* Festive top ribbon */}
      <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-emerald-600 via-amber-400 to-red-600" />

      <motion.div
        animate={{ rotate: [-6, 6, -6] }}
        transition={{ duration: 1.8, repeat: Infinity }}
        className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-4 ring-amber-100"
      >
        <PartyPopper className="h-7 w-7 text-red-600" />
      </motion.div>

      <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
        <Sparkles className="h-3.5 w-3.5" />
        {solvedOnClue
          ? `Solved on Clue ${solvedOnClue} of 3!`
          : "Mystery Solved!"}
      </div>

      <h2 className="mt-4 font-display text-2xl font-bold text-emerald-950">
        {message || "Congratulations! You found me! 🎉"}
      </h2>

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.4 }}
        className="mx-auto mt-6 w-44 overflow-hidden rounded-2xl border-4 border-amber-300 bg-slate-100 shadow-lg"
      >
        <img
          src={resolveImageUrl(person.image)}
          alt={person.name}
          className="aspect-square w-full object-cover"
        />
      </motion.div>

      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
          Your Secret Santa Is
        </p>
        <h3 className="mt-1 font-display text-3xl font-bold text-slate-900">
          {person.name}
        </h3>
        {(person.designation || person.department) && (
          <p className="mt-1 text-sm text-slate-500">
            {[person.designation, person.department].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      <div className="mt-6 rounded-2xl bg-gradient-to-r from-emerald-900 to-red-800 px-4 py-3 text-xs font-medium text-white shadow-sm">
        🎄 Merry Christmas! Hope you love your gift!
      </div>
    </motion.div>
  );
}
