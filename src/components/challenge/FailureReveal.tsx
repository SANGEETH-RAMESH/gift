"use client";

import React from "react";
import { motion } from "framer-motion";
import { Loader2, RotateCcw } from "lucide-react";
import { resolveImageUrl } from "@/lib/utils";
import { RevealedPerson } from "@/types";
import { Button } from "@/components/ui/button";

interface FailureRevealProps {
  person: RevealedPerson;
  message: string;
  allowRetry: boolean;
  retrying: boolean;
  onRetry: () => void;
}

export function FailureReveal({
  person,
  message,
  allowRetry,
  retrying,
  onRetry,
}: FailureRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="relative w-full overflow-hidden rounded-3xl border-2 border-red-400/50 bg-white p-7 text-center text-slate-900 shadow-2xl"
    >
      <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-red-600 via-amber-400 to-red-600" />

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
        <p className="mt-2 text-xs leading-relaxed text-slate-500">{message}</p>
      )}

      <motion.div
        animate={{ rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="mx-auto mt-5 w-44 overflow-hidden rounded-2xl border-4 border-red-200 bg-slate-100 shadow-lg"
      >
        <img
          src={resolveImageUrl(person.image)}
          alt={person.name}
          className="aspect-square w-full object-cover"
        />
      </motion.div>

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-red-600">
          It Was Actually
        </p>
        <h3 className="mt-1 font-display text-2xl font-bold text-slate-900">
          {person.name}
        </h3>
        {(person.designation || person.department) && (
          <p className="mt-0.5 text-xs text-slate-500">
            {[person.designation, person.department].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      {allowRetry && (
        <Button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="mt-6 w-full bg-red-700 text-white hover:bg-red-800"
          size="lg"
        >
          {retrying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Resetting Challenge...
            </>
          ) : (
            <>
              <RotateCcw className="h-4 w-4" />
              Try Again
            </>
          )}
        </Button>
      )}
    </motion.div>
  );
}
