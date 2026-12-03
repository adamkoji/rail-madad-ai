"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Clock,
  Mic,
  ShieldCheck,
  Sparkles,
  Train,
} from "lucide-react";

interface SolutionTabItem {
  id: string;
  number: string;
  tabLabel: string;
  title: string;
  description: string;
  photoStatus: string;
  highlights: string[];
  imageUrl: string;
}

const SOLUTION_TABS: SolutionTabItem[] = [
  {
    id: "report",
    number: "01",
    tabLabel: "Report an onboard issue",
    title: "Report an onboard issue in seconds",
    description:
      "Enter your 10-digit PNR and describe what went wrong by text, voice, or photo. Your request is matched straight to the right railway team with your coach and berth attached.",
    photoStatus: "⚡ Instant PNR & Coach Match",
    highlights: [
      "Voice & Photo Ready",
      "Auto Coach Detection",
      "Direct Station Alert",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "track",
    number: "02",
    tabLabel: "Track live resolution",
    title: "Follow every step until it is resolved",
    description:
      "Watch your complaint move from logged to station dispatch in real time. See which upcoming station team has been notified and when help is expected to reach your coach.",
    photoStatus: "📍 Live Station Dispatch Tracking",
    highlights: [
      "Real-Time Stepper",
      "Next Halt ETA",
      "Instant Status Alerts",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1515165562839-978bbcf18277?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "emergency",
    number: "03",
    tabLabel: "Request medical or security help",
    title: "Priority dispatch for urgent emergencies",
    description:
      "Medical emergencies and onboard security alerts jump straight to the top of the control room queue. Railway doctors and security staff are alerted ahead of the very next halt.",
    photoStatus: "🚨 15-Min Emergency Escalation",
    highlights: [
      "Priority Medical Team",
      "Onboard RPF Escort",
      "Next-Station Rapid Care",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1532105956626-9569c03602f6?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "dispatch",
    number: "04",
    tabLabel: "Manage station dispatch",
    title: "Coordinated control room operations",
    description:
      "Railway officers see active reports sorted by urgency, spot multiple complaints from the same coach immediately, and dispatch cleaning, electrical, or catering teams in one click.",
    photoStatus: "🛡️ Smart Coach Alert Grouping",
    highlights: [
      "Urgency-Sorted Queue",
      "Shared Coach Grouping",
      "1-Click Team Dispatch",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=85",
  },
];

interface AnalyticsBarPoint {
  day: string;
  metric: string;
  heightPct: number;
  featured?: boolean;
}

const ANALYTICS_BARS: AnalyticsBarPoint[] = [
  { day: "06 AM", metric: "91.2%", heightPct: 36 },
  { day: "08 AM", metric: "93.0%", heightPct: 48 },
  { day: "10 AM", metric: "94.6%", heightPct: 60 },
  { day: "12 PM", metric: "95.8%", heightPct: 72 },
  { day: "02 PM", metric: "94.9%", heightPct: 62 },
  { day: "04 PM", metric: "96.5%", heightPct: 78 },
  { day: "06 PM", metric: "98.4%", heightPct: 95, featured: true },
  { day: "08 PM", metric: "97.1%", heightPct: 84 },
  { day: "10 PM", metric: "95.4%", heightPct: 68 },
  { day: "12 AM", metric: "93.8%", heightPct: 54 },
  { day: "02 AM", metric: "92.5%", heightPct: 46 },
  { day: "04 AM", metric: "94.1%", heightPct: 58 },
];

interface LandingViewProps {
  onReportIssue: () => void;
  onTrackComplaint: () => void;
  onQuickDemo: () => void;
}

export default function LandingView({
  onReportIssue,
  onTrackComplaint,
  onQuickDemo,
}: LandingViewProps) {
  const [activeSolutionIdx, setActiveSolutionIdx] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  const currentSolution = SOLUTION_TABS[activeSolutionIdx];

  const handleCarouselTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsCarouselPaused(true);
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    touchEndXRef.current = null;
  };

  const handleCarouselTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    touchEndXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleCarouselTouchEnd = () => {
    if (touchStartXRef.current !== null && touchEndXRef.current !== null) {
      const delta = touchStartXRef.current - touchEndXRef.current;
      if (delta > 40) {
        handleNextSolution();
      } else if (delta < -40) {
        handlePrevSolution();
      }
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
    setIsCarouselPaused(false);
  };

  // Auto-rotate carousel every 3 seconds (resets cleanly on manual click, pauses on hover)
  useEffect(() => {
    if (isCarouselPaused) return;
    const timer = window.setTimeout(() => {
      setActiveSolutionIdx((prev) =>
        prev === SOLUTION_TABS.length - 1 ? 0 : prev + 1
      );
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [activeSolutionIdx, isCarouselPaused]);

  const handlePrevSolution = () => {
    setActiveSolutionIdx((prev) =>
      prev === 0 ? SOLUTION_TABS.length - 1 : prev - 1
    );
  };

  const handleNextSolution = () => {
    setActiveSolutionIdx((prev) =>
      prev === SOLUTION_TABS.length - 1 ? 0 : prev + 1
    );
  };

  const getRelativeOffset = (index: number): number => {
    const total = SOLUTION_TABS.length;
    let diff = (index - activeSolutionIdx) % total;
    if (diff < 0) diff += total;
    // Map [0, 1, 2, 3] -> [0 (center), 1 (right), 2 (back), -1 (left)]
    if (diff === total - 1) return -1;
    return diff;
  };

  const get3DCardStyle = (offset: number): React.CSSProperties => {
    if (offset === 0) {
      return {
        transform: "translate3d(-50%, 0px, 0px) rotateY(0deg) scale(1)",
        opacity: 1,
        filter: "blur(0px)",
        zIndex: 30,
        pointerEvents: "auto",
      };
    }
    if (offset === 1) {
      return {
        transform: "translate3d(-10%, 8px, -190px) rotateY(-22deg) scale(0.85)",
        opacity: 0.72,
        filter: "blur(0.6px)",
        zIndex: 20,
        pointerEvents: "auto",
      };
    }
    if (offset === -1) {
      return {
        transform: "translate3d(-90%, 8px, -190px) rotateY(22deg) scale(0.85)",
        opacity: 0.72,
        filter: "blur(0.6px)",
        zIndex: 20,
        pointerEvents: "auto",
      };
    }
    return {
      transform: "translate3d(-50%, 16px, -380px) rotateY(0deg) scale(0.72)",
      opacity: 0,
      filter: "blur(4px)",
      zIndex: 10,
      pointerEvents: "none",
    };
  };

  return (
    <div className="w-full text-zinc-950 dark:text-zinc-50 transition-colors duration-300">
      {/* 1. Full-Width Hero Banner with Equal Tight 4-Side Padding */}
      <div className="w-full p-2.5 sm:p-3.5">
        <section className="group relative flex min-h-[500px] sm:min-h-[600px] w-full flex-col justify-between overflow-hidden rounded-[26px] sm:rounded-[32px] bg-zinc-900 px-5 py-6 sm:p-8 shadow-xl">
          {/* Fallback Warm Slate Gradient + Real High-Speed Train Photography */}
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-800 to-stone-900" />
          <img
            src="https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=2200&q=85"
            alt="High-Speed Express Train"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.02]"
          />

          {/* Smooth Progressive Left-Side Blur & Dark Warm Tint */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/60 to-transparent" />
          <div className="pointer-events-none absolute inset-0 backdrop-blur-[6px] hero-left-blur" />

          {/* Top Spacer reserved for the Persistent Overlaid Header */}
          <div className="relative z-10 h-14 sm:h-20" />

          {/* Hero Center-Left Headline & Subtext */}
          <div className="relative z-20 my-auto py-6 sm:py-12">
            <h1 className="max-w-xl text-3xl font-medium leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl">
              Fast Onboard Help &amp;
              <br />
              Railway Support
            </h1>
            <p className="mt-3.5 max-w-md text-sm leading-relaxed text-white/80 sm:mt-4 sm:text-base">
              Trusted by millions of passengers and railway control rooms for
              instant onboard assistance, cleanliness, and safety support.
            </p>
          </div>

          {/* Hero Bottom Action Row */}
          <div className="relative z-20 flex flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onReportIssue}
                className="whitespace-nowrap rounded-full bg-[#FF5500] px-5 py-3 text-[11px] sm:px-6 sm:py-3.5 sm:text-xs font-semibold uppercase tracking-wider text-white shadow-lg transition-all duration-200 hover:bg-[#E04B00] hover:scale-[1.03] hover:shadow-orange-500/25 active:scale-95"
              >
                REPORT AN ISSUE
              </button>
              <button
                type="button"
                onClick={onTrackComplaint}
                className="whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-5 py-3 text-[11px] sm:px-6 sm:py-3.5 sm:text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md transition-all duration-200 hover:bg-white/25 hover:scale-[1.03] active:scale-95"
              >
                TRACK COMPLAINT
              </button>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={onQuickDemo}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onQuickDemo();
              }}
              className="flex cursor-pointer items-center gap-3 self-start rounded-full border border-white/20 bg-white/15 p-1.5 pr-4 sm:p-2 sm:pr-5 backdrop-blur-xl transition-all duration-200 hover:bg-white/25 hover:scale-[1.03] active:scale-95 sm:self-auto"
            >
              <img
                src="https://images.unsplash.com/photo-1515165562839-978bbcf18277?auto=format&fit=crop&w=160&q=80"
                alt="Quick Demo"
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover ring-2 ring-white/30"
              />
              <div>
                <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white">
                  QUICK DEMO
                </div>
                <div className="text-[11px] sm:text-xs text-white/75">
                  Try sample accounts
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 2. Centered "Solutions" Seamless 3D Carousel Showcase */}
      <section className="mx-auto max-w-[1360px] px-4 py-12 sm:px-8 sm:py-20 overflow-hidden">
        <div className="flex flex-col items-center space-y-8">
          {/* Centered "Solutions" Heading & Frosted Segmented Pill Dock */}
          <div className="flex flex-col items-center text-center space-y-5">
            <div className="flex flex-col items-center space-y-2.5">
              <div className="inline-flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF5500] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF5500]" />
                </span>
                <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
                  Solutions
                </h2>
              </div>
              <div className="h-[3px] w-14 rounded-full bg-gradient-to-r from-[#FF5500] to-orange-300" />
            </div>

            {/* Mobile & Tablet (< 1024px): Clean Single-Row Horizontal Scrollable Pill Strip */}
            <div className="lg:hidden flex w-full max-w-[calc(100vw-2rem)] overflow-x-auto no-scrollbar items-center gap-2 pb-2 px-1">
              {SOLUTION_TABS.map((item, idx) => {
                const isActive = idx === activeSolutionIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSolutionIdx(idx)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 whitespace-nowrap ${
                      isActive
                        ? "bg-gradient-to-r from-[#FF5500] to-[#FF7733] text-white shadow-md shadow-orange-500/25"
                        : "border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    {item.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Desktop (>= 1024px): Centered Frosted Glass Segmented Pill Dock */}
            <div className="hidden lg:inline-flex flex-nowrap items-center gap-1.5 rounded-full border border-orange-200/60 dark:border-white/10 bg-white/75 dark:bg-zinc-900/75 p-1.5 shadow-sm backdrop-blur-xl">
              {SOLUTION_TABS.map((item, idx) => {
                const isActive = idx === activeSolutionIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSolutionIdx(idx)}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-300 whitespace-nowrap ${
                      isActive
                        ? "bg-gradient-to-r from-[#FF5500] to-[#FF7733] text-white shadow-md shadow-orange-500/25 scale-[1.02]"
                        : "text-zinc-600 dark:text-zinc-400 hover:-translate-y-0.5 hover:text-[#FF5500] dark:hover:text-orange-300"
                    }`}
                  >
                    {item.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile & Tablet (< 1024px): Hardware-Accelerated Centered Peeking Card Carousel */}
          <div
            onMouseEnter={() => setIsCarouselPaused(true)}
            onMouseLeave={() => setIsCarouselPaused(false)}
            onTouchStart={handleCarouselTouchStart}
            onTouchMove={handleCarouselTouchMove}
            onTouchEnd={handleCarouselTouchEnd}
            className="lg:hidden relative w-full overflow-hidden py-3"
          >
            <div
              className="flex w-full items-stretch"
              style={{
                transform: `translate3d(calc(7% - ${activeSolutionIdx * 86}%), 0, 0)`,
                transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                willChange: "transform",
              }}
            >
              {SOLUTION_TABS.map((item, idx) => {
                const isActive = idx === activeSolutionIdx;
                return (
                  <div key={item.id} className="w-[86%] shrink-0 px-2">
                    <div
                      onClick={() => {
                        if (!isActive) setActiveSolutionIdx(idx);
                      }}
                      className={`h-full rounded-[28px] border bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-6 backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? "scale-100 opacity-100 z-10 border-orange-200/80 dark:border-white/15 shadow-[0_20px_50px_-12px_rgba(255,85,0,0.16)]"
                          : "scale-[0.93] opacity-50 blur-[0.5px] cursor-pointer border-orange-200/50 dark:border-white/10"
                      }`}
                    >
                      <div className="flex h-full flex-col gap-5 sm:flex-row sm:gap-6">
                        <div className="sm:w-2/5 shrink-0">
                          <div className="relative h-48 sm:h-64 w-full overflow-hidden rounded-2xl shadow-md bg-zinc-900">
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              loading="eager"
                              className="h-full w-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-orange-950/15 to-transparent" />
                            <div className="absolute top-3 left-3 rounded-full border border-white/25 bg-zinc-950/45 px-2.5 py-1 font-mono text-[11px] font-bold text-white backdrop-blur-md">
                              {item.number} / 04
                            </div>
                            <div className="absolute bottom-3 left-3 right-3">
                              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xl">
                                {item.photoStatus}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="relative flex flex-1 flex-col justify-between sm:w-3/5 space-y-4">
                          <div className="space-y-2">
                            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white leading-tight">
                              {item.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {item.highlights.map((chip) => (
                              <span
                                key={chip}
                                className="inline-flex items-center gap-1.5 rounded-full border border-orange-200/70 dark:border-orange-500/20 bg-orange-50/80 dark:bg-orange-500/10 px-3 py-1 text-xs font-semibold text-zinc-800 dark:text-orange-100"
                              >
                                <Sparkles className="h-3 w-3 text-[#FF5500]" />
                                {chip}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-100 dark:border-white/10 pt-4">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onReportIssue();
                              }}
                              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF7733] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-500/25 active:scale-95"
                            >
                              <span>Try This Now</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>

                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                                <strong className="text-zinc-950 dark:text-white">
                                  {item.number}
                                </strong>{" "}
                                / 04
                              </span>
                              <button
                                type="button"
                                aria-label="Previous solution"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePrevSolution();
                                }}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200/80 dark:border-white/15 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 active:scale-95"
                              >
                                <ArrowLeft className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                aria-label="Next solution"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleNextSolution();
                                }}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200/80 dark:border-white/15 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 active:scale-95"
                              >
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop (>= 1024px): Centered Seamless 3D Perspective Carousel Stage */}
          <div
            onMouseEnter={() => setIsCarouselPaused(true)}
            onMouseLeave={() => setIsCarouselPaused(false)}
            className="hidden lg:block relative w-full h-[420px] overflow-hidden pt-3"
            style={{ perspective: "1600px" }}
          >
            {SOLUTION_TABS.map((item, idx) => {
              const offset = getRelativeOffset(idx);
              const isActive = offset === 0;
              const cardStyle = get3DCardStyle(offset);

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (!isActive) setActiveSolutionIdx(idx);
                  }}
                  style={{
                    ...cardStyle,
                    transformStyle: "preserve-3d",
                    willChange: "transform, opacity, filter",
                    transition:
                      "transform 850ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms cubic-bezier(0.22, 1, 0.36, 1), filter 650ms ease, box-shadow 500ms ease",
                  }}
                  className={`absolute left-1/2 top-2 w-[92%] sm:w-[76%] lg:w-[66%] max-w-[820px] rounded-[32px] border bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-8 backdrop-blur-2xl ${
                    isActive
                      ? "border-orange-200/90 dark:border-white/15 shadow-[0_30px_75px_-15px_rgba(255,85,0,0.18)]"
                      : "cursor-pointer border-orange-200/60 dark:border-white/10 shadow-[0_20px_50px_-15px_rgba(255,85,0,0.10)] hover:opacity-90"
                  }`}
                >
                  <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
                    {/* Left Media Column */}
                    <div className="sm:w-2/5 shrink-0">
                      <div className="group/photo relative h-52 sm:h-72 w-full overflow-hidden rounded-2xl shadow-lg bg-zinc-900">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/photo:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-orange-950/15 to-transparent" />

                        <div className="absolute top-3.5 left-3.5 rounded-full border border-white/25 bg-zinc-950/45 px-3 py-1 font-mono text-[11px] font-bold text-white backdrop-blur-md">
                          {item.number} / 04
                        </div>

                        <div className="absolute bottom-3.5 left-3.5 right-3.5">
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xl shadow-md">
                            {item.photoStatus}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Content Column */}
                    <div className="relative flex flex-col justify-between sm:w-3/5 space-y-4">
                      <div className="pointer-events-none absolute -top-2 right-0 select-none text-6xl sm:text-7xl font-bold bg-gradient-to-b from-orange-500/20 to-transparent bg-clip-text text-transparent">
                        {item.number}
                      </div>

                      <div className="space-y-2.5 pr-14">
                        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 py-1">
                        {item.highlights.map((chip) => (
                          <span
                            key={chip}
                            className="inline-flex items-center gap-1.5 rounded-full border border-orange-200/70 dark:border-orange-500/20 bg-orange-50/80 dark:bg-orange-500/10 px-3.5 py-1.5 text-xs font-semibold text-zinc-800 dark:text-orange-100 transition-transform duration-200 hover:-translate-y-0.5"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-[#FF5500]" />
                            {chip}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-orange-100 dark:border-white/10 pt-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onReportIssue();
                          }}
                          className="group/cta inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF7733] px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-orange-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-orange-500/40 active:scale-95"
                        >
                          <span>Try This Now</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-1" />
                        </button>

                        <div className="flex items-center gap-3">
                          <div className="hidden sm:flex items-center gap-1.5 mr-1">
                            {SOLUTION_TABS.map((seg, i) => (
                              <button
                                key={seg.id}
                                type="button"
                                aria-label={`Go to step ${seg.number}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveSolutionIdx(i);
                                }}
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                  i === activeSolutionIdx
                                    ? "w-7 bg-[#FF5500]"
                                    : "w-2 bg-orange-200 dark:bg-zinc-700 hover:bg-orange-400"
                                }`}
                              />
                            ))}
                          </div>

                          <span className="font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                            <strong className="text-zinc-950 dark:text-white">
                              {currentSolution.number}
                            </strong>{" "}
                            / 04
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label="Previous solution"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePrevSolution();
                              }}
                              className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200/80 dark:border-white/15 bg-white/80 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 backdrop-blur-md transition-all duration-200 hover:border-[#FF5500] hover:bg-[#FF5500] hover:text-white active:scale-95"
                            >
                              <ArrowLeft className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Next solution"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleNextSolution();
                              }}
                              className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200/80 dark:border-white/15 bg-white/80 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 backdrop-blur-md transition-all duration-200 hover:border-[#FF5500] hover:bg-[#FF5500] hover:text-white active:scale-95"
                            >
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Elevated "SERVICES / Built for Every Journey" Luxury Warm-Glass Bento Grid */}
      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24 space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#FF5500]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-300">
              SERVICES
            </span>
          </div>
          <h2 className="text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-6xl">
            Built for Every Journey
          </h2>
          <p className="max-w-lg text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Simple onboard help for passengers and live station coordination for
            railway control teams, crafted for speed and peace of mind.
          </p>
        </div>

        {/* 2-Column Luxury Warm-Glass Bento Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: Passenger Assistance Portal */}
          <div
            role="button"
            tabIndex={0}
            onClick={onReportIssue}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") onReportIssue();
            }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[32px] border border-orange-200/60 dark:border-white/10 bg-white/75 dark:bg-zinc-900/75 p-6 sm:p-7 shadow-[0_20px_50px_-12px_rgba(255,85,0,0.10)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-300/90 hover:shadow-[0_28px_70px_-12px_rgba(255,85,0,0.20)] cursor-pointer space-y-6"
          >
            {/* Subtle Radial Orange Glow Spotlight in Top-Right */}
            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#FF5500]/10 blur-3xl transition-opacity duration-500 group-hover:bg-[#FF5500]/20" />

            {/* Top Floating Header Pill */}
            <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl border border-orange-100/90 dark:border-white/10 bg-white/90 dark:bg-zinc-950/70 px-4 py-3 shadow-xs backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                  Passenger Assistance Portal
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF5500]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF5500]" />
                  24×7 Onboard Support
                </span>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-orange-200/70 dark:border-white/15 bg-orange-50/70 dark:bg-zinc-800 text-zinc-900 dark:text-white transition-all duration-300 group-hover:rotate-45 group-hover:border-[#FF5500] group-hover:bg-[#FF5500] group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>

            {/* Interactive Feature Pill Cards + Framed Train Visual Card */}
            <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
              <div className="space-y-2.5 sm:col-span-7">
                <div className="flex items-center gap-3.5 rounded-2xl border border-orange-200/50 dark:border-white/10 bg-orange-50/70 dark:bg-white/[0.04] p-3.5 transition-all duration-200 hover:translate-x-1 hover:bg-white dark:hover:bg-zinc-800/90 hover:shadow-md">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5500] to-[#FF7733] text-white shadow-sm">
                    <Mic className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-zinc-950 dark:text-white">
                      Voice, Photo &amp; Text Help
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Report effortlessly in English or Hindi
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-orange-200/50 dark:border-white/10 bg-orange-50/70 dark:bg-white/[0.04] p-3.5 transition-all duration-200 hover:translate-x-1 hover:bg-white dark:hover:bg-zinc-800/90 hover:shadow-md">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-[#FF5500]">
                    <Camera className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-zinc-950 dark:text-white">
                      Instant Coach Detection
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Auto-links train, berth &amp; next halt
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-orange-200/50 dark:border-white/10 bg-orange-50/70 dark:bg-white/[0.04] p-3.5 transition-all duration-200 hover:translate-x-1 hover:bg-white dark:hover:bg-zinc-800/90 hover:shadow-md">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-[#FF5500]">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-zinc-950 dark:text-white">
                      Live Resolution Updates
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Track staff arrival at every station
                    </div>
                  </div>
                </div>
              </div>

              {/* Framed Train Visual with Floating Glass Badges */}
              <div className="relative h-56 sm:h-60 overflow-hidden rounded-2xl shadow-lg sm:col-span-5 bg-zinc-900">
                <img
                  src="https://images.unsplash.com/photo-1515165562839-978bbcf18277?auto=format&fit=crop&w=600&q=85"
                  alt="Coach Assistance Preview"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent" />

                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-zinc-950/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                  <Train className="h-3 w-3 text-[#FF7733]" />
                  Coach B4 · Verified
                </div>

                <div className="absolute bottom-3 left-3 right-3 inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-[11px] font-semibold text-white backdrop-blur-xl">
                  <Clock className="h-3.5 w-3.5 text-[#FF7733] shrink-0" />
                  <span>15m Priority Response</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Live Resolution Analytics */}
          <div
            role="button"
            tabIndex={0}
            onClick={onTrackComplaint}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") onTrackComplaint();
            }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[32px] border border-orange-200/60 dark:border-white/10 bg-white/75 dark:bg-zinc-900/75 p-6 sm:p-7 shadow-[0_20px_50px_-12px_rgba(255,85,0,0.10)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-300/90 hover:shadow-[0_28px_70px_-12px_rgba(255,85,0,0.20)] cursor-pointer space-y-5"
          >
            {/* Subtle Radial Orange Glow Spotlight in Top-Right */}
            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#FF5500]/12 blur-3xl transition-opacity duration-500 group-hover:bg-[#FF5500]/22" />

            {/* Top Floating Header Pill */}
            <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl border border-orange-100/90 dark:border-white/10 bg-white/90 dark:bg-zinc-950/70 px-4 py-3 shadow-xs backdrop-blur-md">
              <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                Live Resolution Analytics
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF7733] px-3 py-1 text-[11px] font-bold text-white shadow-md shadow-orange-500/25">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {hoveredBarIdx !== null
                  ? `${ANALYTICS_BARS[hoveredBarIdx].day} · ${ANALYTICS_BARS[hoveredBarIdx].metric}`
                  : "98.4% Resolved"}
              </span>
            </div>

            {/* 3-Metric Quick Summary Strip */}
            <div className="relative z-10 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-orange-200/50 dark:border-white/10 bg-orange-50/70 dark:bg-white/[0.04] px-3 py-2.5 text-center">
                <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Avg Dispatch
                </div>
                <div className="mt-0.5 text-sm font-bold text-zinc-950 dark:text-white">
                  4.2 min
                </div>
              </div>
              <div className="rounded-2xl border border-orange-200/50 dark:border-white/10 bg-orange-50/70 dark:bg-white/[0.04] px-3 py-2.5 text-center">
                <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Active Trains
                </div>
                <div className="mt-0.5 text-sm font-bold text-zinc-950 dark:text-white">
                  120+
                </div>
              </div>
              <div className="rounded-2xl border border-orange-200/50 dark:border-white/10 bg-orange-50/70 dark:bg-white/[0.04] px-3 py-2.5 text-center">
                <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Passenger Rating
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#FF5500]">
                  4.9★
                </div>
              </div>
            </div>

            {/* Upgraded Interactive Warm-Gradient Bar Chart */}
            <div className="relative z-10 flex flex-1 flex-col justify-end rounded-2xl border border-orange-100/80 dark:border-white/10 bg-white/60 dark:bg-zinc-950/40 px-4 pt-10 pb-3.5">
              <div className="flex h-40 items-end justify-between gap-2">
                {ANALYTICS_BARS.map((bar, i) => {
                  const isHovered = hoveredBarIdx === i;
                  const isHighlighted =
                    isHovered || (hoveredBarIdx === null && bar.featured);

                  return (
                    <div
                      key={bar.day}
                      onMouseEnter={() => setHoveredBarIdx(i)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setHoveredBarIdx(i);
                      }}
                      className="relative flex h-full w-full flex-col items-center justify-end gap-1.5"
                    >
                      {isHovered && (
                        <div className="pointer-events-none absolute -top-9 z-20 whitespace-nowrap rounded-full bg-zinc-950 dark:bg-white px-2.5 py-1 text-[10px] font-bold text-white dark:text-zinc-950 shadow-md">
                          {bar.day} · {bar.metric}
                        </div>
                      )}
                      <div
                        className={`w-full rounded-t-full transition-all duration-200 ${
                          isHighlighted
                            ? "bg-gradient-to-t from-[#FF5500] via-[#FF7733] to-[#FFA366] scale-y-105 shadow-md shadow-orange-500/35"
                            : "bg-gradient-to-t from-orange-200/85 to-orange-100/50 dark:from-zinc-800 dark:to-zinc-700/60 hover:from-[#FF5500] hover:to-[#FFA366]"
                        }`}
                        style={{ height: `${bar.heightPct}%` }}
                      />
                      <span className="hidden sm:block text-[9px] font-medium text-zinc-400">
                        {bar.day.split(" ")[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
