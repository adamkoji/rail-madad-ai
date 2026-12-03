"use client";

import React from "react";

export default function BackgroundWaves() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 3 Heavily Blurred Ambient Sunset-Orange & Warm Peach Orbs */}
      <div
        className="animate-ambient-orb-slow absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 85, 0, 0.13) 0%, rgba(255, 119, 51, 0.04) 60%, transparent 100%)",
          filter: "blur(90px)",
        }}
      />
      <div
        className="animate-ambient-orb-mid absolute top-[28%] -right-24 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 145, 77, 0.16) 0%, rgba(255, 180, 130, 0.06) 62%, transparent 100%)",
          filter: "blur(90px)",
        }}
      />
      <div
        className="animate-ambient-orb-deep absolute -bottom-32 left-[22%] h-[540px] w-[540px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 215, 185, 0.30) 0%, rgba(255, 120, 45, 0.08) 58%, transparent 100%)",
          filter: "blur(90px)",
        }}
      />

      {/* Sweeping Animated SVG Bezier Wave Ribbons */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="animate-wave-drift absolute -left-[6%] top-[18%] h-[75%] w-[112%] opacity-90 dark:opacity-55"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="railWaveFill1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255, 85, 0, 0.14)" />
            <stop offset="50%" stopColor="rgba(255, 145, 77, 0.08)" />
            <stop offset="100%" stopColor="rgba(255, 165, 110, 0.03)" />
          </linearGradient>
          <linearGradient id="railWaveStroke1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255, 85, 0, 0.22)" />
            <stop offset="55%" stopColor="rgba(255, 140, 66, 0.14)" />
            <stop offset="100%" stopColor="rgba(255, 165, 110, 0.04)" />
          </linearGradient>
        </defs>

        <path
          d="M-60 410 C 260 250, 560 570, 920 390 C 1180 260, 1340 340, 1520 260 L 1520 560 C 1280 650, 1020 450, 700 560 C 380 670, 160 470, -60 560 Z"
          fill="url(#railWaveFill1)"
        />
        <path
          d="M-40 360 C 290 200, 610 520, 960 340 C 1210 210, 1360 300, 1520 220"
          stroke="url(#railWaveStroke1)"
          strokeWidth="2.2"
        />
        <path
          d="M-60 490 C 310 620, 640 350, 990 480 C 1220 565, 1380 460, 1520 410"
          stroke="url(#railWaveStroke1)"
          strokeWidth="1.6"
        />
      </svg>

      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="animate-wave-drift-reverse absolute -left-[6%] top-[42%] h-[65%] w-[112%] opacity-80 dark:opacity-45"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="railWaveFill2" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="rgba(255, 85, 0, 0.12)" />
            <stop offset="50%" stopColor="rgba(255, 165, 110, 0.07)" />
            <stop offset="100%" stopColor="rgba(255, 215, 185, 0.03)" />
          </linearGradient>
        </defs>
        <path
          d="M-80 610 C 280 740, 620 440, 980 590 C 1220 690, 1380 540, 1520 490 L 1520 790 C 1260 860, 960 680, 640 770 C 340 850, 120 710, -80 760 Z"
          fill="url(#railWaveFill2)"
        />
        <path
          d="M-40 570 C 320 690, 640 410, 1020 545 C 1260 630, 1400 520, 1520 465"
          stroke="rgba(255, 85, 0, 0.16)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
