"use client";

import React from "react";
import { motion } from "framer-motion";
import { Snowflake, Sparkles, Star } from "lucide-react";

const snowflakes = [
  { left: "8%", delay: 0, duration: 9, size: 16 },
  { left: "22%", delay: 1.5, duration: 11, size: 12 },
  { left: "38%", delay: 0.8, duration: 10, size: 18 },
  { left: "54%", delay: 2.4, duration: 12, size: 14 },
  { left: "70%", delay: 1.1, duration: 9.5, size: 16 },
  { left: "85%", delay: 3.0, duration: 11.5, size: 13 },
  { left: "93%", delay: 0.4, duration: 10.5, size: 15 },
];

export function ChristmasBackdrop({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#072617] via-[#0b3822] to-[#061e12] text-white">
      {/* Warm golden & crimson ambient glows */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-red-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

      {/* Twinkling fairy lights */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-around px-4 pt-3 opacity-80">
        {Array.from({ length: 9 }).map((_, idx) => (
          <motion.div
            key={idx}
            animate={{ opacity: [0.35, 1, 0.35], scale: [0.92, 1.12, 0.92] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              delay: idx * 0.25,
            }}
            className={`h-2.5 w-2.5 rounded-full shadow-lg ${
              idx % 3 === 0
                ? "bg-amber-300 shadow-amber-300/60"
                : idx % 3 === 1
                ? "bg-red-400 shadow-red-400/60"
                : "bg-emerald-300 shadow-emerald-300/60"
            }`}
          />
        ))}
      </div>

      {/* Subtle falling snowflakes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {snowflakes.map((flake, i) => (
          <motion.div
            key={i}
            initial={{ y: -40, opacity: 0 }}
            animate={{
              y: ["0vh", "105vh"],
              opacity: [0, 0.55, 0.55, 0],
              rotate: [0, 180],
            }}
            transition={{
              duration: flake.duration,
              repeat: Infinity,
              delay: flake.delay,
              ease: "linear",
            }}
            style={{ left: flake.left }}
            className="absolute top-0 text-white/30"
          >
            <Snowflake style={{ width: flake.size, height: flake.size }} />
          </motion.div>
        ))}
      </div>

      {/* Corner festive stars */}
      <motion.div
        animate={{ rotate: [0, 12, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute right-6 top-12 text-amber-300/30"
      >
        <Star className="h-8 w-8 fill-amber-300/20" />
      </motion.div>
      <motion.div
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-6 bottom-12 text-amber-200/25"
      >
        <Sparkles className="h-7 w-7" />
      </motion.div>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center px-4 py-10">
        {children}
      </main>
    </div>
  );
}
