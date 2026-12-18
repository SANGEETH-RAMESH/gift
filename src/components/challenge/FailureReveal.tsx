"use client";

import React from "react";
import { motion } from "framer-motion";
import { resolveImageUrl } from "@/lib/utils";
import { RevealedPerson } from "@/types";
import { FestiveCard } from "./FestiveCard";

interface FailureRevealProps {
  person: RevealedPerson;
  message: string;
}

export function FailureReveal({ person, message }: FailureRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      <FestiveCard topper="bow" className="pt-8 text-center">
        {/* Funny bouncing Santa / laugh animation */}
        <motion.div
          animate={{
            rotate: [-10, 10, -10, 10, 0],
            y: [0, -6, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatDelay: 1.2,
          }}
          className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-4xl shadow-inner ring-4 ring-red-100"
        >
          🎅
        </motion.div>

        <h2 className="font-display text-2xl font-extrabold tracking-tight text-red-700">
          404 – FRIEND NOT FOUND! 😂
        </h2>
        <p className="mt-1.5 text-base font-bold text-slate-800">
          You&apos;re officially a fake friend!
        </p>
        {message && (
          <p className="mt-2 text-xs leading-relaxed text-[#5c554c]">
            {message}
          </p>
        )}

        <motion.div
          animate={{ rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mx-auto mt-5 h-44 w-44 overflow-hidden rounded-2xl border-[3px] border-red-300 bg-white p-0.5 shadow-lg"
        >
          <img
            src={resolveImageUrl(person.image)}
            alt={person.name}
            className="h-full w-full rounded-[0.8rem] object-cover"
          />
        </motion.div>

        <div className="mt-5 flex items-center justify-center gap-3 px-2">
          <div className="h-px flex-1 bg-[#dfd2be]" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-red-700">
            It Was Actually
          </p>
          <div className="h-px flex-1 bg-[#dfd2be]" />
        </div>

        <h3 className="mt-2 font-display text-3xl font-extrabold text-[#0b3b22]">
          {person.name}
        </h3>
        {(person.designation || person.department) && (
          <p className="mt-1 text-xs font-medium text-[#6c6458]">
            {[person.designation, person.department].filter(Boolean).join(" · ")}
          </p>
        )}

        <div className="mt-5 rounded-full bg-red-100/90 px-4 py-2.5 text-xs font-semibold text-red-800">
          Challenge completed — only one attempt allowed!
        </div>
      </FestiveCard>
    </motion.div>
  );
}
