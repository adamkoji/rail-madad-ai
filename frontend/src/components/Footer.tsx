"use client";

import React from "react";
import BrandLogo from "@/components/BrandLogo";

interface FooterProps {
  onGoHome: () => void;
  onReportIssue: () => void;
  onTrackTicket: () => void;
  onOpenPassenger: () => void;
  onOpenControlRoom: () => void;
}

export default function Footer({
  onGoHome,
  onReportIssue,
  onTrackTicket,
  onOpenPassenger,
  onOpenControlRoom,
}: FooterProps) {
  return (
    <footer className="w-full px-2.5 sm:px-3.5 pb-2.5 sm:pb-3.5 pt-4">
      <div className="rail-footer-card relative w-full overflow-hidden rounded-[28px] sm:rounded-[32px] border border-orange-200/60 dark:border-orange-500/20">
        {/* Right-Side Concentric Wave Rings SVG Watermark */}
        <svg
          viewBox="0 0 420 420"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 top-1/2 h-[420px] w-[420px] -translate-y-1/2 opacity-25 dark:opacity-20"
        >
          <defs>
            <linearGradient
              id="footerArcGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#FF7733" />
              <stop offset="100%" stopColor="#FF5500" />
            </linearGradient>
          </defs>
          <circle
            cx="260"
            cy="210"
            r="75"
            stroke="url(#footerArcGrad)"
            strokeWidth="16"
            strokeOpacity="0.55"
          />
          <circle
            cx="260"
            cy="210"
            r="118"
            stroke="url(#footerArcGrad)"
            strokeWidth="18"
            strokeOpacity="0.48"
          />
          <circle
            cx="260"
            cy="210"
            r="164"
            stroke="url(#footerArcGrad)"
            strokeWidth="20"
            strokeOpacity="0.40"
          />
          <circle
            cx="260"
            cy="210"
            r="212"
            stroke="url(#footerArcGrad)"
            strokeWidth="22"
            strokeOpacity="0.32"
          />
          <circle
            cx="260"
            cy="210"
            r="262"
            stroke="url(#footerArcGrad)"
            strokeWidth="24"
            strokeOpacity="0.24"
          />
          <circle
            cx="260"
            cy="210"
            r="314"
            stroke="url(#footerArcGrad)"
            strokeWidth="26"
            strokeOpacity="0.16"
          />
        </svg>

        {/* Upper Balanced 3-Column Layout */}
        <div className="relative z-10 flex flex-col justify-between gap-10 px-8 pt-10 pb-8 sm:px-14 md:flex-row">
          {/* Column 1: Matching Stylish Header Brand Logo & Mission */}
          <div className="space-y-3">
            <BrandLogo tone="auto" size="lg" onClick={onGoHome} />
            <p className="max-w-xs text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Simplifying railway assistance through smart routing. We turn
              onboard passenger concerns into instant station action.
            </p>
          </div>

          {/* Right Link Columns: Quick Access & Services */}
          <div className="flex flex-wrap gap-12 sm:gap-20 md:pr-10">
            <div>
              <h3 className="mb-4 text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                Quick Access
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                <li>
                  <button
                    type="button"
                    onClick={onReportIssue}
                    className="transition-colors hover:text-[#FF5500]"
                  >
                    Report Issue
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onTrackTicket}
                    className="transition-colors hover:text-[#FF5500]"
                  >
                    Track Ticket
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenPassenger}
                    className="transition-colors hover:text-[#FF5500]"
                  >
                    Passenger Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenControlRoom}
                    className="transition-colors hover:text-[#FF5500]"
                  >
                    Control Room
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                Services
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                <li>
                  <button
                    type="button"
                    onClick={onReportIssue}
                    className="transition-colors hover:text-[#FF5500]"
                  >
                    Onboard Help
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onReportIssue}
                    className="transition-colors hover:text-[#FF5500]"
                  >
                    Medical &amp; Safety
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onTrackTicket}
                    className="transition-colors hover:text-[#FF5500]"
                  >
                    Coach Support
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onGoHome}
                    className="transition-colors hover:text-[#FF5500]"
                  >
                    Helpline 139
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Divider & Clean Legal / Copyright Row */}
        <div className="relative z-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-900/10 dark:border-white/10 px-8 py-5 sm:flex-row sm:px-14">
          <div className="flex items-center gap-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <button
              type="button"
              onClick={onGoHome}
              className="transition-colors hover:text-[#FF5500]"
            >
              Terms &amp; condition
            </button>
            <span className="opacity-40">|</span>
            <button
              type="button"
              onClick={onGoHome}
              className="transition-colors hover:text-[#FF5500]"
            >
              Privacy Policy
            </button>
          </div>

          <div className="text-xs text-zinc-700 dark:text-zinc-300">
            ©2026 Rail Madad. All right reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
