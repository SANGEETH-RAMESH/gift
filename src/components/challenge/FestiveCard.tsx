"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function GiftBoxTopper() {
  return (
    <motion.svg
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      viewBox="0 0 96 86"
      className="h-20 w-24 drop-shadow-[0_10px_14px_rgba(0,0,0,0.32)]"
      aria-hidden="true"
    >
      {/* Left & right bow loops */}
      <path
        d="M48 25 C34 5, 16 11, 22 25 C25 31, 41 29, 48 25 Z"
        fill="#d91b23"
      />
      <path
        d="M48 25 C36 12, 23 16, 27 25"
        fill="none"
        stroke="#ff6b6b"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M48 25 C62 5, 80 11, 74 25 C71 31, 55 29, 48 25 Z"
        fill="#b81017"
      />
      <path
        d="M48 25 C60 12, 73 16, 69 25"
        fill="none"
        stroke="#ff6b6b"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.35"
      />
      {/* Ribbon tails */}
      <path d="M44 26 L30 39 L38 40 L48 28 Z" fill="#a80d14" />
      <path d="M52 26 L66 39 L58 40 L48 28 Z" fill="#990b12" />
      {/* Center bow knot */}
      <rect x="42" y="19" width="12" height="10" rx="4" fill="#e5242c" />

      {/* Lid */}
      <rect
        x="14"
        y="27"
        width="68"
        height="15"
        rx="4"
        fill="#fff8ef"
        stroke="#eadbc8"
        strokeWidth="1"
      />
      {/* Lid shadow */}
      <rect x="17" y="42" width="62" height="4" fill="#dfc8af" opacity="0.7" />
      {/* Box body */}
      <rect
        x="17"
        y="42"
        width="62"
        height="38"
        rx="4"
        fill="#f7ecdd"
        stroke="#e6d4be"
        strokeWidth="1"
      />
      {/* Vertical ribbon on lid & box */}
      <rect x="42" y="27" width="12" height="15" fill="#d91b23" />
      <rect x="42" y="42" width="12" height="38" fill="#c6161d" />
      {/* Subtle shading on right half */}
      <rect
        x="48"
        y="42"
        width="31"
        height="38"
        rx="3"
        fill="#000000"
        opacity="0.04"
      />
    </motion.svg>
  );
}

export function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("h-6 w-6", className)}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
        fill="url(#sparkleGrad)"
      />
      <defs>
        <linearGradient id="sparkleGrad" x1="2" y1="2" x2="22" y2="22">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function SantaHatIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 40"
      className={cn("h-9 w-11", className)}
      aria-hidden="true"
    >
      {/* Red cone */}
      <path
        d="M8 26 C11 10, 26 3, 39 13 C34 15, 31 20, 32 26 Z"
        fill="#d91b23"
      />
      {/* Highlight */}
      <path
        d="M14 23 C16 14, 24 8, 33 11"
        fill="none"
        stroke="#ff7b7b"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.4"
      />
      {/* White fur brim */}
      <rect x="5" y="24" width="29" height="9" rx="4.5" fill="#ffffff" />
      <rect
        x="5"
        y="24"
        width="29"
        height="9"
        rx="4.5"
        fill="none"
        stroke="#e7dfd5"
        strokeWidth="1"
      />
      {/* White pom-pom */}
      <circle cx="40" cy="17" r="5" fill="#ffffff" stroke="#e7dfd5" strokeWidth="1" />
    </svg>
  );
}

function RibbonBowTopper() {
  return (
    <motion.svg
      animate={{ scale: [1, 1.04, 1] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      viewBox="0 0 110 66"
      className="h-14 w-24 drop-shadow-[0_8px_12px_rgba(0,0,0,0.35)]"
      aria-hidden="true"
    >
      {/* Flowing ribbon tails */}
      <path d="M48 34 L24 58 L36 59 L53 38 Z" fill="#a80e15" />
      <path d="M62 34 L86 58 L74 59 L57 38 Z" fill="#920a10" />
      {/* Left bow loop */}
      <path
        d="M53 30 C35 4, 8 10, 16 30 C21 39, 43 36, 53 30 Z"
        fill="#d91b23"
      />
      <path
        d="M50 28 C36 12, 18 16, 22 29"
        fill="none"
        stroke="#ff7e7e"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.4"
      />
      {/* Right bow loop */}
      <path
        d="M57 30 C75 4, 102 10, 94 30 C89 39, 67 36, 57 30 Z"
        fill="#b81017"
      />
      <path
        d="M60 28 C74 12, 92 16, 88 29"
        fill="none"
        stroke="#ff7e7e"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.35"
      />
      {/* Center knot */}
      <rect x="46" y="21" width="18" height="15" rx="6" fill="#e5242c" />
    </motion.svg>
  );
}

export function FestiveCard({
  children,
  className,
  showGiftTopper = true,
  topper,
}: {
  children: React.ReactNode;
  className?: string;
  showGiftTopper?: boolean;
  topper?: "gift" | "bow" | "none";
}) {
  const activeTopper = topper ?? (showGiftTopper ? "gift" : "none");

  return (
    <div
      className={cn(
        "relative w-full",
        activeTopper === "gift" ? "mt-8" : activeTopper === "bow" ? "mt-5" : ""
      )}
    >
      {activeTopper === "gift" && (
        <div className="pointer-events-none absolute -top-11 left-1/2 z-20 -translate-x-1/2">
          <GiftBoxTopper />
        </div>
      )}
      {activeTopper === "bow" && (
        <div className="pointer-events-none absolute -top-7 left-1/2 z-20 -translate-x-1/2">
          <RibbonBowTopper />
        </div>
      )}

      {/* Candy-cane / Christmas striped outer border */}
      <div
        className="rounded-[2rem] p-[7px] shadow-[0_24px_55px_rgba(0,0,0,0.5)]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, #c61a22 0px, #c61a22 14px, #fdf4e7 14px, #fdf4e7 26px, #0b4a2b 26px, #0b4a2b 40px, #fdf4e7 40px, #fdf4e7 52px)",
        }}
      >
        <div
          className={cn(
            "rounded-[1.6rem] bg-[#fbf1e4] px-6 pb-7 pt-10 text-slate-900 shadow-[inset_0_2px_8px_rgba(255,255,255,0.85)]",
            className
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
