"use client";

import React from "react";

interface BrandLogoProps {
  tone?: "light" | "auto";
  size?: "md" | "lg";
  onClick?: () => void;
}

export default function BrandLogo({
  tone = "auto",
  size = "md",
  onClick,
}: BrandLogoProps) {
  const textClass =
    tone === "light"
      ? "text-white"
      : "text-zinc-950 dark:text-white";

  const isLarge = size === "lg";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex shrink-0 items-baseline gap-1 sm:gap-1.5 whitespace-nowrap tracking-tight text-left focus:outline-none"
    >
      <span
        className={`font-extrabold tracking-tight ${textClass} ${
          isLarge ? "text-3xl sm:text-4xl" : "text-base sm:text-2xl"
        }`}
      >
        Rail
      </span>
      <span
        className={`font-serif italic font-semibold leading-none text-[#FF5500] transition-transform duration-300 group-hover:translate-x-0.5 ${
          isLarge ? "text-4xl sm:text-5xl" : "text-xl sm:text-3xl"
        }`}
      >
        Madad
      </span>
    </button>
  );
}
