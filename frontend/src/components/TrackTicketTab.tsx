"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  RefreshCw,
  Search,
  Train,
} from "lucide-react";
import { ComplaintRecord, UserProfile } from "@/types/rail";

interface TrackTicketTabProps {
  currentUser: UserProfile;
  complaints: ComplaintRecord[];
  loading: boolean;
  onRefresh: () => void;
}

const STEP_LABELS: string[] = [
  "Logged",
  "Assigned",
  "Team Notified",
  "Resolved",
];

function getActiveStepIndex(status: number): number {
  if (status === 3) return 3;
  if (status === 1) return 2;
  return 1;
}

export default function TrackTicketTab({
  currentUser,
  complaints,
  loading,
  onRefresh,
}: TrackTicketTabProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");

  const personalTickets = useMemo(() => {
    const uid = (currentUser.id || "").toLowerCase();
    const uEmail = (currentUser.email || "").toLowerCase();
    const uName = (currentUser.name || "").toLowerCase();

    return complaints.filter(
      (c) =>
        (c.user_id || "").toLowerCase() === uid ||
        (c.email || "").toLowerCase() === uEmail ||
        (c.passenger_name || "").toLowerCase() === uName
    );
  }, [complaints, currentUser]);

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return personalTickets;
    // Allow passenger to also look up any specific ticket code by typing it
    return complaints.filter(
      (c) =>
        (c.ticket_code || "").toLowerCase().includes(q) ||
        (c.pnr || "").toLowerCase().includes(q) ||
        (c.category_type || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q)
    );
  }, [complaints, personalTickets, searchQuery]);

  const priorityStyles: Record<string, string> = {
    critical: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    high: "bg-[#FF5500]/10 text-[#FF5500]",
    medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    low: "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300",
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
            LIVE UPDATES
          </span>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            My Tickets &amp; Status
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            {currentUser.train_summary || currentUser.badge}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket code or issue..."
              className="w-full rounded-full border border-zinc-200 dark:border-zinc-800 bg-[#F4F5F7] dark:bg-[#141720] pl-10 pr-4 py-2 text-xs sm:text-sm text-zinc-950 dark:text-white focus:border-[#FF5500] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Ticket Cards */}
      <div className="space-y-4">
        {filteredComplaints.length === 0 ? (
          <div className="editorial-bento rounded-[28px] p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No tickets found. Submit a new complaint to track it here.
          </div>
        ) : (
          filteredComplaints.map((ticket) => {
            const activeStep = getActiveStepIndex(ticket.status);
            const sevKey = (ticket.severity || "medium").toLowerCase();
            const badgeClass =
              priorityStyles[sevKey] || priorityStyles.medium;

            return (
              <div
                key={ticket.complaint_id}
                className="editorial-bento rounded-[24px] p-4 sm:p-6 space-y-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#FF5500]/30"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-zinc-950 dark:text-white">
                        {ticket.ticket_code || ticket.complaint_id}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 border border-zinc-200/70 dark:border-zinc-800">
                        <Train className="h-3 w-3 text-[#FF5500]" />
                        {ticket.train_number || "12951"} · Coach{" "}
                        {ticket.coach || "B4"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeClass}`}
                      >
                        {ticket.severity} priority
                      </span>
                      <span className="rounded-full bg-white dark:bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                        {ticket.department}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                      {ticket.category_type} ·{" "}
                      <span className="font-normal text-zinc-600 dark:text-zinc-400">
                        {ticket.sub_type}
                      </span>
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                      {ticket.description}
                    </p>
                  </div>

                  <div className="text-right text-xs text-zinc-500 dark:text-zinc-400 space-y-0.5">
                    <div>
                      PNR: <strong className="text-zinc-800 dark:text-zinc-200">{ticket.pnr}</strong>
                    </div>
                    {ticket.next_station && (
                      <div className="font-semibold text-[#FF5500]">
                        Next Halt: {ticket.next_station}
                      </div>
                    )}
                  </div>
                </div>

                {/* Shared Coach Notice */}
                {(ticket.upvotes || 1) >= 2 && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#FF5500]/10 px-3.5 py-1 text-xs font-semibold text-[#FF5500]">
                    <span className="h-2 w-2 rounded-full bg-[#FF5500]" />
                    Multiple passengers in Coach {ticket.coach || "B4"} reported
                    this — prioritized for faster action
                  </div>
                )}

                {/* Clean 4-Step Status Bar */}
                <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                  {STEP_LABELS.map((label, idx) => {
                    const reached = idx <= activeStep;
                    return (
                      <div
                        key={label}
                        className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                          reached
                            ? "bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white border border-zinc-200 dark:border-zinc-700"
                            : "bg-transparent text-zinc-400 border border-dashed border-zinc-300 dark:border-zinc-800"
                        }`}
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            reached ? "text-[#FF5500]" : "text-zinc-400"
                          }`}
                        />
                        <span>{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
