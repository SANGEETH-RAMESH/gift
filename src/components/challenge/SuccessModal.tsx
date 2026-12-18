"use client";

import React from "react";
import { motion } from "framer-motion";
import { Gift } from "lucide-react";
import { resolveImageUrl } from "@/lib/utils";
import { RevealedPerson } from "@/types";
import { FestiveCard, SparkleIcon } from "./FestiveCard";

interface SuccessModalProps {
  person: RevealedPerson;
  message: string;
  solvedOnClue?: number;
}

function HollySprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 36 28"
      className={`h-6 w-8 shrink-0 ${flip ? "-scale-x-100" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M6 22 C8 12, 16 7, 25 9 C22 15, 16 21, 6 22 Z"
        fill="#166534"
      />
      <path
        d="M11 24 C16 17, 23 15, 31 18 C26 23, 19 26, 11 24 Z"
        fill="#15803d"
      />
      <circle cx="9" cy="21" r="2.6" fill="#dc2626" />
      <circle cx="13" cy="18" r="2.4" fill="#ef4444" />
      <circle cx="14" cy="23" r="2.3" fill="#b91c1c" />
    </svg>
  );
}

function GoldBurstRays({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 28 40"
      className={`h-9 w-6 shrink-0 ${flip ? "-scale-x-100" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M22 12 L8 6 M20 20 L4 20 M22 28 L8 34"
        stroke="#eab308"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SuccessModal({
  person,
  message,
  solvedOnClue,
}: SuccessModalProps) {
  const isDefaultMessage =
    !message || message.trim() === "Congratulations! You found me! 🎉";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 250, damping: 22 }}
      className="w-full"
    >
      <FestiveCard topper="bow" className="pt-8 text-center">
        {/* Top party popper badge */}
        <motion.div
          animate={{ rotate: [-5, 5, -5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e9dcc7] bg-[#fffaf2] text-2xl shadow-sm"
        >
          🎉
        </motion.div>

        {/* Gold scroll banner */}
        <div className="relative mx-auto mt-3 inline-flex items-center justify-center">
          <div className="rounded-md bg-gradient-to-b from-[#fce08b] to-[#f2bd4e] px-5 py-1 text-xs font-bold text-[#3f2a06] shadow-sm">
            🎄 {solvedOnClue ? `Solved on Clue ${solvedOnClue} of 3!` : "Mystery Solved!"}
          </div>
        </div>

        {/* Congratulations heading with sparkles */}
        <div className="relative mt-3 flex items-center justify-center gap-1.5">
          <SparkleIcon className="-mt-4 h-4 w-4 shrink-0" />
          <h2 className="font-display text-[1.95rem] font-extrabold leading-tight tracking-tight text-[#0b3b22] sm:text-[2.15rem]">
            Congratulations! 🎉
          </h2>
          <SparkleIcon className="mt-3 h-4 w-4 shrink-0" />
        </div>

        {/* Crimson swallowtail ribbon */}
        <div className="relative mx-auto mt-2.5 flex items-center justify-center">
          <SparkleIcon className="mr-2 h-4 w-4 shrink-0" />
          <div className="relative inline-block rounded-md bg-gradient-to-b from-[#d91a21] to-[#a70c13] px-7 py-1.5 text-base font-bold text-white shadow-[0_6px_14px_rgba(167,12,19,0.35)]">
            {isDefaultMessage ? "You found me!" : message}
          </div>
          <SparkleIcon className="ml-2 h-4 w-4 shrink-0" />
        </div>

        {/* Framed portrait with golden border and burst rays */}
        <div className="mt-5 flex items-center justify-center gap-2">
          <GoldBurstRays />
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.12, duration: 0.35 }}
            className="h-44 w-44 overflow-hidden rounded-2xl border-[3px] border-[#d9a426] bg-white p-0.5 shadow-[0_10px_25px_rgba(0,0,0,0.18)]"
          >
            <img
              src={resolveImageUrl(person.image)}
              alt={person.name}
              className="h-full w-full rounded-[0.8rem] object-cover"
            />
          </motion.div>
          <GoldBurstRays flip />
        </div>

        {/* YOUR SECRET SANTA IS */}
        <div className="mt-5 flex items-center justify-center gap-3 px-2">
          <div className="h-px flex-1 bg-[#dfd2be]" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5c554c]">
            Your Secret Santa Is
          </p>
          <div className="h-px flex-1 bg-[#dfd2be]" />
        </div>

        {/* Name flanked by holly sprigs */}
        <div className="mt-2 flex items-center justify-center gap-2">
          <HollySprig />
          <h3 className="font-display text-3xl font-extrabold leading-tight text-[#0b3b22]">
            {person.name}
          </h3>
          <HollySprig flip />
        </div>

        {(person.designation || person.department) && (
          <p className="mt-1 text-xs font-medium text-[#6c6458]">
            {[person.designation, person.department].filter(Boolean).join(" · ")}
          </p>
        )}

        {/* Bottom gradient pill */}
        <div className="mt-5 flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#0a4b29] via-[#66231c] to-[#a70d14] px-5 py-2.5 text-xs font-semibold text-white shadow-md">
          <Gift className="h-5 w-5 shrink-0 text-amber-300" />
          <span className="leading-snug">
            Merry Christmas! Hope you love your gift! 🎁
          </span>
        </div>
      </FestiveCard>
    </motion.div>
  );
}
