"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  Compass,
  FilePlus2,
  LogOut,
  Moon,
  ShieldAlert,
  Sun,
  X,
} from "lucide-react";
import {
  ComplaintRecord,
  OperationsAnalytics,
  TaxonomyResponse,
  UserProfile,
} from "@/types/rail";
import {
  FALLBACK_PROFILES,
  fetchAnalytics,
  fetchAuthProfiles,
  fetchComplaints,
  fetchTaxonomy,
  loginWithProfile,
} from "@/lib/api";
import BrandLogo from "@/components/BrandLogo";
import BackgroundWaves from "@/components/BackgroundWaves";
import Footer from "@/components/Footer";
import LandingView from "@/components/LandingView";
import LoginView from "@/components/LoginView";
import LodgeComplaintTab from "@/components/LodgeComplaintTab";
import TrackTicketTab from "@/components/TrackTicketTab";
import ControlRoomTab from "@/components/ControlRoomTab";
import OperationsTab from "@/components/OperationsTab";

type ActiveSpaView = "home" | "login" | "dashboard";
type WorkspaceTabId = "lodge" | "track" | "control" | "operations";

interface NavItemConfig {
  id: WorkspaceTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PASSENGER_NAV_ITEMS: NavItemConfig[] = [
  { id: "lodge", label: "Lodge Complaint", icon: FilePlus2 },
  { id: "track", label: "My Tickets & Status", icon: Compass },
];

const ADMIN_NAV_ITEMS: NavItemConfig[] = [
  { id: "control", label: "Control Room Queue", icon: ShieldAlert },
  { id: "operations", label: "Operations Analytics", icon: BarChart3 },
];

const FALLBACK_COMPLAINTS: ComplaintRecord[] = [
  {
    complaint_id: "cmp-seed-001",
    ticket_code: "RM-2026-1001",
    user_id: "usr-rajesh",
    passenger_name: "Rajesh Kulkarni",
    email: "rajesh.k@email.com",
    pnr: "2458916302",
    train_number: "12951",
    train_name: "Mumbai-New Delhi Rajdhani Express",
    coach: "B4",
    berth: "34 (Lower)",
    next_station: "Kota Jn (KOTA)",
    category_type: "Medical Assistance",
    sub_type: "Medical Assistance",
    description:
      "Senior citizen passenger on berth 34 experiencing acute chest pain and breathlessness. Urgent railway doctor required at Kota Jn.",
    severity: "critical",
    severity_rank: 1,
    department: "Medical",
    status: 0,
    sla_minutes: 15,
    upvotes: 1,
  },
  {
    complaint_id: "cmp-seed-003",
    ticket_code: "RM-2026-1003",
    user_id: "usr-aarav",
    passenger_name: "Aarav Sharma",
    email: "aarav.sharma@email.com",
    pnr: "2458916302",
    train_number: "12951",
    train_name: "Mumbai-New Delhi Rajdhani Express",
    coach: "B4",
    berth: "32 (Lower)",
    next_station: "Kota Jn (KOTA)",
    category_type: "Electrical Equipment",
    sub_type: "Air Conditioner",
    description:
      "Mere B4 coach mein AC bilkul kaam nahi kar raha hai, suffocation ho rahi hai pichle 1 ghante se.",
    severity: "high",
    severity_rank: 2,
    department: "Electrical Engineering",
    status: 0,
    sla_minutes: 30,
    upvotes: 3,
  },
];

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeSpaView, setActiveSpaView] = useState<ActiveSpaView>("home");
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>("lodge");

  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState<boolean>(false);

  const [profiles, setProfiles] = useState<UserProfile[]>(FALLBACK_PROFILES);
  const [taxonomy, setTaxonomy] = useState<TaxonomyResponse | null>(null);
  const [complaints, setComplaints] =
    useState<ComplaintRecord[]>(FALLBACK_COMPLAINTS);
  const [analytics, setAnalytics] = useState<OperationsAnalytics | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [profRes, taxRes, compRes, anaRes] = await Promise.allSettled([
        fetchAuthProfiles(),
        fetchTaxonomy(),
        fetchComplaints(),
        fetchAnalytics(),
      ]);

      if (profRes.status === "fulfilled" && profRes.value.length > 0) {
        setProfiles(profRes.value);
      }
      if (taxRes.status === "fulfilled") setTaxonomy(taxRes.value);
      if (compRes.status === "fulfilled" && compRes.value.length > 0) {
        setComplaints(compRes.value);
      }
      if (anaRes.status === "fulfilled") setAnalytics(anaRes.value);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  const handleLoginProfile = async (targetProfile: UserProfile) => {
    const authed = await loginWithProfile({
      profile_id: targetProfile.id,
      email: targetProfile.email,
    });
    setCurrentUser(authed);
    setProfileMenuOpen(false);
    setActiveTab(authed.role === "admin" ? "control" : "lodge");
    setActiveSpaView("dashboard");
    void loadAllData();
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setProfileMenuOpen(false);
    setActiveSpaView("login");
  };

  const handleReportIssueNav = () => {
    setProfileMenuOpen(false);
    if (!currentUser) {
      setActiveSpaView("login");
      return;
    }
    setActiveTab(currentUser.role === "admin" ? "control" : "lodge");
    setActiveSpaView("dashboard");
  };

  const handleTrackComplaintNav = () => {
    setProfileMenuOpen(false);
    if (!currentUser) {
      setActiveSpaView("login");
      return;
    }
    setActiveTab(currentUser.role === "admin" ? "control" : "track");
    setActiveSpaView("dashboard");
  };

  const handleDashboardOrLoginNav = () => {
    setProfileMenuOpen(false);
    if (!currentUser) {
      setActiveSpaView("login");
      return;
    }
    setActiveSpaView("dashboard");
  };

  const handleGoHome = () => {
    setProfileMenuOpen(false);
    setActiveSpaView("home");
  };

  const handleOpenPassengerFromFooter = () => {
    setProfileMenuOpen(false);
    if (currentUser && currentUser.role === "passenger") {
      setActiveTab("lodge");
      setActiveSpaView("dashboard");
      return;
    }
    const defaultPassenger = passengerProfiles[0] || FALLBACK_PROFILES[2];
    void handleLoginProfile(defaultPassenger);
  };

  const handleOpenControlRoomFromFooter = () => {
    setProfileMenuOpen(false);
    if (currentUser && currentUser.role === "admin") {
      setActiveTab("control");
      setActiveSpaView("dashboard");
      return;
    }
    const defaultAdmin = adminProfiles[0] || FALLBACK_PROFILES[0];
    void handleLoginProfile(defaultAdmin);
  };

  const handleComplaintCreated = (newRecord: ComplaintRecord) => {
    setComplaints((prev) => [newRecord, ...prev]);
    void loadAllData();
  };

  const handleComplaintUpdated = (updatedRecord: ComplaintRecord) => {
    setComplaints((prev) =>
      prev.map((item) =>
        item.complaint_id === updatedRecord.complaint_id ? updatedRecord : item
      )
    );
    void loadAllData();
  };

  const adminProfiles = useMemo(
    () => profiles.filter((p) => p.role === "admin"),
    [profiles]
  );
  const passengerProfiles = useMemo(
    () => profiles.filter((p) => p.role === "passenger"),
    [profiles]
  );

  const isHomeOverlay = activeSpaView === "home";
  const isAdmin = currentUser?.role === "admin";
  const navItems: NavItemConfig[] = isAdmin
    ? ADMIN_NAV_ITEMS
    : PASSENGER_NAV_ITEMS;

  const userFirstName = currentUser?.name.split(" ")[0] || "";
  const userInitials = currentUser
    ? currentUser.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  return (
    <div className="relative flex min-h-screen w-full flex-col transition-colors duration-300">
      {/* Fixed Blurry Warm Sunset-Orange & Flowing SVG Wave Backdrop */}
      <BackgroundWaves />

      {/* 1. Persistent SPA Header (Overlaid inside Hero on 'home', Docked Floating Glass Bar on 'login' & 'dashboard') */}
      <header
        className={
          isHomeOverlay
            ? "absolute top-0 left-0 right-0 z-40 px-5 sm:px-11 pt-6 sm:pt-10"
            : "sticky top-0 z-40 w-full px-2.5 sm:px-3.5 pt-2.5 sm:pt-3.5"
        }
      >
        <div
          className={`flex w-full items-center justify-between gap-2 overflow-hidden transition-all duration-300 ${
            isHomeOverlay
              ? ""
              : "rounded-[22px] sm:rounded-[24px] border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-[#141720]/90 px-3.5 sm:px-7 py-2.5 sm:py-3 shadow-sm backdrop-blur-xl"
          }`}
        >
          {/* Left: Compact Rail Madad Brand Wordmark */}
          <BrandLogo
            tone={isHomeOverlay ? "light" : "auto"}
            onClick={handleGoHome}
          />

          {/* Right: Strictly 3 Single-Line Controls ONLY (Report Issue, Login/Dashboard, Theme Switcher) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Control 1: Report Issue Pill */}
            <button
              type="button"
              onClick={handleReportIssueNav}
              className="whitespace-nowrap rounded-full bg-[#FF5500] px-3 py-1.5 text-[11px] sm:px-5 sm:py-2.5 sm:text-xs font-semibold text-white shadow-md transition-all duration-200 hover:bg-[#E04B00] hover:scale-[1.03] hover:shadow-orange-500/25 active:scale-95"
            >
              Report Issue
            </button>

            {/* Control 2: Dynamic Login / Dashboard Pill */}
            {currentUser ? (
              <button
                type="button"
                onClick={handleDashboardOrLoginNav}
                className={`inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] sm:px-5 sm:py-2.5 sm:text-xs font-semibold shadow-sm transition-all duration-200 hover:scale-[1.03] active:scale-95 ${
                  isHomeOverlay
                    ? "bg-white text-zinc-950 hover:bg-zinc-100"
                    : activeSpaView === "dashboard"
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "border border-zinc-200 dark:border-zinc-700 bg-[#F4F5F7] dark:bg-zinc-900 text-zinc-950 dark:text-white hover:bg-zinc-200/70"
                }`}
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <span>
                  Dashboard
                  <span className="hidden sm:inline"> · {userFirstName}</span>
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDashboardOrLoginNav}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] sm:px-5 sm:py-2.5 sm:text-xs font-semibold shadow-sm transition-all duration-200 hover:scale-[1.03] active:scale-95 ${
                  isHomeOverlay
                    ? "bg-white text-zinc-950 hover:bg-zinc-100"
                    : "border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                Login
              </button>
            )}

            {/* Control 3: Animated Theme Switcher Circular Icon Button */}
            <button
              type="button"
              aria-label="Toggle Light/Dark Theme"
              onClick={() => setDarkMode((d) => !d)}
              className={`group flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 hover:scale-105 active:scale-95 ${
                isHomeOverlay
                  ? "border-white/25 bg-white/15 text-white backdrop-blur-md hover:bg-white/25"
                  : "border-zinc-200 dark:border-zinc-800 bg-[#F4F5F7] dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:border-[#FF5500]/50"
              }`}
            >
              <span className="inline-flex transition-transform duration-500 group-hover:rotate-45">
                {darkMode ? (
                  <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                )}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Smoothly Animated SPA Main Content Switcher */}
      <main key={activeSpaView} className="animate-spa-transition relative z-10 flex-1 w-full">
        {activeSpaView === "home" && (
          <LandingView
            onReportIssue={handleReportIssueNav}
            onTrackComplaint={handleTrackComplaintNav}
            onQuickDemo={() => setActiveSpaView("login")}
          />
        )}

        {activeSpaView === "login" && (
          <LoginView
            profiles={profiles}
            onBackToHome={handleGoHome}
            onLoginSuccess={(prof) => void handleLoginProfile(prof)}
          />
        )}

        {activeSpaView === "dashboard" && currentUser && (
          <div className="mx-auto max-w-6xl px-3.5 py-5 sm:px-8 sm:py-8 space-y-6 sm:space-y-8">
            {/* Clean Dashboard Top Role Bar & Sub-Navigation Switcher */}
            <div className="relative z-30 flex flex-col gap-2.5 rounded-[24px] border border-orange-200/60 dark:border-zinc-800 bg-white/80 dark:bg-[#141720]/90 p-3 sm:p-3.5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
              {/* Role-Specific Sub-Nav Pills (Clean 2-Col Grid on Mobile) */}
              <div className="grid grid-cols-2 w-full sm:flex sm:w-auto items-center gap-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`inline-flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                        isActive
                          ? "bg-[#FF5500]/10 text-zinc-950 dark:bg-zinc-900 dark:text-white shadow-xs ring-1 ring-orange-200/80 dark:ring-white/10"
                          : "text-zinc-600 dark:text-zinc-400 hover:bg-orange-50/70 dark:hover:bg-zinc-800/60 hover:text-zinc-950 dark:hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 ${
                          isActive ? "text-[#FF5500]" : "text-zinc-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Right: Compact Switch Profile Dropdown + Sign Out */}
              <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((o) => !o)}
                    className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-900 dark:text-white shadow-2xs transition-all duration-200 hover:border-[#FF5500]/60"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                        isAdmin ? "bg-[#FF5500]" : "bg-zinc-900 dark:bg-zinc-700"
                      }`}
                    >
                      {userInitials}
                    </span>
                    <span className="max-w-[140px] truncate">
                      {currentUser.name}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-200 ${
                        profileMenuOpen ? "rotate-180 text-[#FF5500]" : ""
                      }`}
                    />
                  </button>

                  {/* Solid, Non-Transparent Popover Anchored Left on Mobile (Never Clips Off-Screen) */}
                  {profileMenuOpen && (
                    <div className="animate-spa-transition absolute left-0 right-auto sm:left-auto sm:right-0 top-12 z-[100] w-[min(320px,calc(100vw-2rem))] max-h-[75vh] overflow-y-auto rounded-2xl border border-orange-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 text-xs shadow-2xl space-y-3">
                      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                        <span className="font-semibold text-zinc-950 dark:text-white">
                          Switch Profile
                        </span>
                        <button
                          type="button"
                          onClick={() => setProfileMenuOpen(false)}
                          className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                          Railway Control Room
                        </div>
                        {adminProfiles.map((adm) => (
                          <button
                            key={adm.id}
                            type="button"
                            onClick={() => void handleLoginProfile(adm)}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                              currentUser.id === adm.id
                                ? "bg-[#FF5500]/12 font-semibold text-[#FF5500]"
                                : "hover:bg-orange-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                            }`}
                          >
                            <span className="truncate">{adm.name}</span>
                            <span className="shrink-0 text-[10px] opacity-75">
                              {adm.badge}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div className="space-y-1">
                        <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                          Passengers
                        </div>
                        {passengerProfiles.map((pass) => (
                          <button
                            key={pass.id}
                            type="button"
                            onClick={() => void handleLoginProfile(pass)}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                              currentUser.id === pass.id
                                ? "bg-[#FF5500]/12 font-semibold text-[#FF5500]"
                                : "hover:bg-orange-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                            }`}
                          >
                            <span className="truncate">{pass.name}</span>
                            <span className="shrink-0 text-[10px] opacity-75">
                              {pass.badge}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-zinc-950 dark:bg-white px-3.5 py-2 text-xs font-semibold text-white dark:text-zinc-950 transition-all duration-200 hover:scale-[1.03] active:scale-95"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {/* Smoothly Animated Inner Workspace Tab */}
            <div key={activeTab} className="animate-spa-transition">
              {!isAdmin && activeTab === "lodge" && (
                <LodgeComplaintTab
                  currentUser={currentUser}
                  taxonomy={taxonomy}
                  onComplaintCreated={handleComplaintCreated}
                  onNavigateTab={(target) => setActiveTab(target)}
                />
              )}

              {!isAdmin && activeTab === "track" && (
                <TrackTicketTab
                  currentUser={currentUser}
                  complaints={complaints}
                  loading={loadingData}
                  onRefresh={() => void loadAllData()}
                />
              )}

              {isAdmin && activeTab === "control" && (
                <ControlRoomTab
                  complaints={complaints}
                  taxonomy={taxonomy}
                  onComplaintUpdated={handleComplaintUpdated}
                />
              )}

              {isAdmin && activeTab === "operations" && (
                <OperationsTab analytics={analytics} complaints={complaints} />
              )}
            </div>
          </div>
        )}
      </main>

      {/* 3. Persistent Modern Footer (ALWAYS visible across Home, Login, and Dashboard) */}
      <div className="relative z-10">
        <Footer
          onGoHome={handleGoHome}
          onReportIssue={handleReportIssueNav}
          onTrackTicket={handleTrackComplaintNav}
          onOpenPassenger={handleOpenPassengerFromFooter}
          onOpenControlRoom={handleOpenControlRoomFromFooter}
        />
      </div>
    </div>
  );
}
