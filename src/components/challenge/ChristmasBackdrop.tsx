"use client";

import React from "react";
import { motion } from "framer-motion";

const snowflakes = [
  { left: "10%", delay: 0, duration: 9, size: 5 },
  { left: "24%", delay: 1.5, duration: 11, size: 4 },
  { left: "40%", delay: 0.8, duration: 10, size: 6 },
  { left: "58%", delay: 2.4, duration: 12, size: 4 },
  { left: "74%", delay: 1.1, duration: 9.5, size: 5 },
  { left: "88%", delay: 2.9, duration: 11.5, size: 5 },
];

export function ChristmasBackdrop({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#06321f] text-white">
      {/* Provided Christmas background image */}
      <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center bg-[#06321f]">
        <img
          src="/images/christmas-bg.jpg"
          alt=""
          className="h-full w-full object-cover object-center sm:w-auto sm:max-w-none sm:object-contain sm:[mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]"
        />
      </div>

      {/* Subtle falling snow particles */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        {snowflakes.map((flake, i) => (
          <motion.div
            key={i}
            initial={{ y: -20, opacity: 0 }}
            animate={{
              y: ["0vh", "105vh"],
              opacity: [0, 0.75, 0.75, 0],
            }}
            transition={{
              duration: flake.duration,
              repeat: Infinity,
              delay: flake.delay,
              ease: "linear",
            }}
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
            }}
            className="absolute top-0 rounded-full bg-white/75 blur-[0.5px]"
          />
        ))}
      </div>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[420px] flex-col items-center justify-center px-5 pb-28 pt-24 sm:pb-32 sm:pt-28">
        {children}
      </main>
    </div>
  );
}
