"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Lock, Mail } from "lucide-react";
import { UserProfile } from "@/types/rail";
import { FALLBACK_PROFILES } from "@/lib/api";
import CustomSelect from "@/components/CustomSelect";

interface LoginViewProps {
  profiles: UserProfile[];
  onBackToHome: () => void;
  onLoginSuccess: (profile: UserProfile) => void;
}

const FEATURED_SHORT_META: Record<
  string,
  { subtitle: string; summary: string; cta: string }
> = {
  "usr-aarav": {
    subtitle: "Rajdhani Express · Coach B4",
    summary: "Report onboard comfort issues and follow coach updates.",
    cta: "Open Portal",
  },
  "usr-priya": {
    subtitle: "Vande Bharat · Coach C7",
    summary: "Track cleanliness and catering requests on your journey.",
    cta: "Open Portal",
  },
  "usr-rajesh": {
    subtitle: "Rajdhani Express · Coach B4",
    summary: "Follow urgent medical and security support at the next halt.",
    cta: "Open Portal",
  },
  "admin-1": {
    subtitle: "Railway Control Room",
    summary: "Dispatch station teams and monitor live resolution progress.",
    cta: "Open Control Room",
  },
};

export default function LoginView({
  profiles,
  onBackToHome,
  onLoginSuccess,
}: LoginViewProps) {
  const allProfiles =
    profiles && profiles.length > 0 ? profiles : FALLBACK_PROFILES;

  const [emailInput, setEmailInput] = useState<string>(
    "aarav.sharma@email.com"
  );
  const [passwordInput, setPasswordInput] = useState<string>("railmadad2026");
  const [selectedDropdownId, setSelectedDropdownId] =
    useState<string>("usr-aarav");

  const featuredCards = useMemo(() => {
    const ids = ["usr-aarav", "usr-priya", "usr-rajesh", "admin-1"];
    return ids
      .map((id) => allProfiles.find((p) => p.id === id))
      .filter((p): p is UserProfile => Boolean(p));
  }, [allProfiles]);

  const adminProfiles = useMemo(
    () => allProfiles.filter((p) => p.role === "admin"),
    [allProfiles]
  );

  const passengerProfiles = useMemo(
    () => allProfiles.filter((p) => p.role === "passenger"),
    [allProfiles]
  );

  const handleEmailFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = emailInput.trim().toLowerCase();
    const matched = allProfiles.find((p) => p.email.toLowerCase() === clean);
    if (matched) {
      onLoginSuccess(matched);
      return;
    }
    const isOfficer =
      clean.includes("indianrail") ||
      clean.includes("admin") ||
      clean.includes("control");
    if (isOfficer && adminProfiles[0]) {
      onLoginSuccess(adminProfiles[0]);
      return;
    }
    onLoginSuccess(passengerProfiles[0] || allProfiles[0]);
  };

  const handleQuickCardClick = (profile: UserProfile) => {
    setEmailInput(profile.email);
    setSelectedDropdownId(profile.id);
    onLoginSuccess(profile);
  };

  const handleDropdownSelectChange = (profileId: string) => {
    setSelectedDropdownId(profileId);
    const matched = allProfiles.find((p) => p.id === profileId);
    if (matched) {
      setEmailInput(matched.email);
    }
  };

  const handleLoginSelectedDropdown = () => {
    const matched =
      allProfiles.find((p) => p.id === selectedDropdownId) || allProfiles[0];
    onLoginSuccess(matched);
  };

  return (
    <div className="w-full px-4 py-8 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Page Title & Back Pill */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              ACCOUNT ACCESS
            </span>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
              Sign In to Rail Madad
            </h1>
            <p className="max-w-xl text-sm text-zinc-500 dark:text-zinc-400">
              Choose a passenger account to report or track onboard issues, or
              sign in as a railway officer to manage station dispatch.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToHome}
            className="group inline-flex self-start items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-[#F4F5F7] dark:bg-[#141720] px-4 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-all duration-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:-translate-y-0.5 sm:self-auto"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            Back to Home
          </button>
        </div>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Card: Sign in with Email */}
          <form
            onSubmit={handleEmailFormSubmit}
            className="editorial-bento flex flex-col justify-between rounded-[28px] p-6 sm:p-7 space-y-6 lg:col-span-5 hover:shadow-lg transition-all duration-300"
          >
            <div className="space-y-5">
              <div className="rounded-2xl bg-white dark:bg-zinc-900 px-5 py-3.5 text-sm font-semibold text-zinc-950 dark:text-white shadow-2xs">
                Sign in with Email
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-10 pr-4 py-2.5 text-sm text-zinc-950 dark:text-white focus:border-[#FF5500] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                    <input
                      id="login-password"
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-10 pr-4 py-2.5 text-sm text-zinc-950 dark:text-white focus:border-[#FF5500] focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-[#FF5500] py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:bg-[#E04B00] hover:scale-[1.02] hover:shadow-orange-500/25 active:scale-95"
            >
              Sign In
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </form>

          {/* Right Card: 1-Click Demo Profiles */}
          <div className="editorial-bento rounded-[28px] p-6 sm:p-7 space-y-5 lg:col-span-7 hover:shadow-lg transition-all duration-300">
            <div className="rounded-2xl bg-white dark:bg-zinc-900 px-5 py-3.5 text-sm font-semibold text-zinc-950 dark:text-white shadow-2xs">
              1-Click Demo Profiles
            </div>

            {/* 4 Clean Reactive Cards */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {featuredCards.map((profile) => {
                const isAdmin = profile.role === "admin";
                const meta = FEATURED_SHORT_META[profile.id] || {
                  subtitle: profile.badge,
                  summary: profile.bio,
                  cta: isAdmin ? "Open Control Room" : "Open Portal",
                };

                return (
                  <div
                    key={profile.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleQuickCardClick(profile)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        handleQuickCardClick(profile);
                      }
                    }}
                    className={`group cursor-pointer rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between space-y-3 bg-white dark:bg-zinc-900 ${
                      isAdmin
                        ? "border-[#FF5500]/40 hover:border-[#FF5500]"
                        : "border-zinc-200/80 dark:border-zinc-800 hover:border-[#FF5500]/50"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                          {profile.name}
                        </span>
                        <span
                          className={`h-2 w-2 rounded-full transition-transform duration-300 group-hover:scale-125 ${
                            isAdmin
                              ? "bg-[#FF5500]"
                              : "bg-zinc-300 dark:bg-zinc-600 group-hover:bg-[#FF5500]"
                          }`}
                        />
                      </div>
                      <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {meta.subtitle}
                      </div>
                      <p className="pt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {meta.summary}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 pt-2 text-xs font-semibold text-[#FF5500]">
                      <span>{meta.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Account Switcher Dropdown */}
            <div className="rounded-2xl bg-white dark:bg-zinc-900 p-4 border border-zinc-200/80 dark:border-zinc-800 space-y-2.5">
              <label
                htmlFor="grouped-profile-select"
                className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300"
              >
                Other accounts
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="flex-1 min-w-0">
                  <CustomSelect
                    id="grouped-profile-select"
                    ariaLabel="Other accounts"
                    value={selectedDropdownId}
                    onChange={handleDropdownSelectChange}
                    searchable={false}
                    groups={[
                      {
                        label: "RAILWAY CONTROL ROOM",
                        options: adminProfiles.map((adm) => ({
                          value: adm.id,
                          label: adm.name,
                          sublabel: adm.division || "Operations",
                          dotColor: "bg-[#FF5500]",
                        })),
                      },
                      {
                        label: "PASSENGERS",
                        options: passengerProfiles.map((pass) => ({
                          value: pass.id,
                          label: pass.name,
                          sublabel: pass.badge,
                          dotColor: "bg-emerald-500",
                        })),
                      },
                    ]}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleLoginSelectedDropdown}
                  className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-950 dark:bg-white px-5 py-2.5 text-xs font-semibold text-white dark:text-zinc-950 transition-all duration-200 hover:scale-[1.03] active:scale-95 shrink-0"
                >
                  Continue
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
