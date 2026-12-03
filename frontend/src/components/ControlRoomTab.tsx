"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Loader2,
  Search,
  Train,
  X,
} from "lucide-react";
import {
  CategoryItem,
  ComplaintPatchPayload,
  ComplaintRecord,
  TaxonomyResponse,
} from "@/types/rail";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_DEPARTMENTS,
  updateComplaint,
} from "@/lib/api";
import CustomSelect from "@/components/CustomSelect";

interface ControlRoomTabProps {
  complaints: ComplaintRecord[];
  taxonomy: TaxonomyResponse | null;
  onComplaintUpdated: (updated: ComplaintRecord) => void;
}

export default function ControlRoomTab({
  complaints,
  taxonomy,
  onComplaintUpdated,
}: ControlRoomTabProps) {
  const categories: CategoryItem[] =
    taxonomy?.categories && taxonomy.categories.length > 0
      ? taxonomy.categories
      : FALLBACK_CATEGORIES;

  const departments: string[] = useMemo(() => {
    const list = taxonomy?.departments || FALLBACK_DEPARTMENTS;
    return Array.from(new Set(list.map((d) => d.department)));
  }, [taxonomy]);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredAndSorted = useMemo(() => {
    const rankMap: Record<string, number> = {
      critical: 1,
      high: 2,
      medium: 3,
      low: 4,
    };

    return complaints
      .filter((c) => {
        if (statusFilter === "pending" && c.status !== 0) return false;
        if (statusFilter === "dispatched" && c.status !== 1) return false;
        if (statusFilter === "resolved" && c.status !== 3) return false;
        if (
          severityFilter !== "all" &&
          (c.severity || "").toLowerCase() !== severityFilter
        ) {
          return false;
        }
        if (
          departmentFilter !== "all" &&
          (c.department || "").toLowerCase() !== departmentFilter.toLowerCase()
        ) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          const match =
            (c.ticket_code || "").toLowerCase().includes(q) ||
            (c.pnr || "").toLowerCase().includes(q) ||
            (c.passenger_name || "").toLowerCase().includes(q) ||
            (c.train_number || "").toLowerCase().includes(q) ||
            (c.coach || "").toLowerCase().includes(q) ||
            (c.description || "").toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const rA =
          a.severity_rank ||
          rankMap[(a.severity || "medium").toLowerCase()] ||
          3;
        const rB =
          b.severity_rank ||
          rankMap[(b.severity || "medium").toLowerCase()] ||
          3;
        if (rA !== rB) return rA - rB;
        return (b.created_at || 0) - (a.created_at || 0);
      });
  }, [complaints, statusFilter, severityFilter, departmentFilter, searchQuery]);

  const handleInlinePatch = async (
    complaintId: string,
    patch: ComplaintPatchPayload
  ) => {
    setUpdatingId(complaintId);
    try {
      const updated = await updateComplaint(complaintId, patch);
      onComplaintUpdated(updated);
    } finally {
      setUpdatingId(null);
    }
  };

  const statusPillMap: Record<number, { label: string; style: string }> = {
    0: {
      label: "Pending",
      style: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    1: {
      label: "Team Dispatched",
      style: "bg-[#FF5500]/10 text-[#FF5500]",
    },
    2: {
      label: "Closed",
      style: "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400",
    },
    3: {
      label: "Resolved",
      style: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    },
  };

  const priorityBadgeMap: Record<string, string> = {
    critical: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
    high: "bg-[#FF5500]/15 text-[#FF5500]",
    medium: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    low: "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300",
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
            RAILWAY CONTROL ROOM
          </span>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Active Dispatch Queue
          </h2>
        </div>
        <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {filteredAndSorted.length} tickets sorted by priority
        </div>
      </div>

      {/* Simple Filter Bar */}
      <div className="editorial-bento rounded-[24px] p-4 sm:p-5 grid grid-cols-1 gap-2.5 sm:gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <CustomSelect
          ariaLabel="Filter by Status"
          value={statusFilter}
          onChange={setStatusFilter}
          searchable={false}
          options={[
            { value: "all", label: "Status: All", dotColor: "bg-zinc-400" },
            { value: "pending", label: "Pending", dotColor: "bg-amber-500" },
            {
              value: "dispatched",
              label: "Team Dispatched",
              dotColor: "bg-[#FF5500]",
            },
            {
              value: "resolved",
              label: "Resolved",
              dotColor: "bg-emerald-500",
            },
          ]}
        />

        <CustomSelect
          ariaLabel="Filter by Priority"
          value={severityFilter}
          onChange={setSeverityFilter}
          searchable={false}
          options={[
            { value: "all", label: "Priority: All", dotColor: "bg-zinc-400" },
            { value: "critical", label: "Critical", dotColor: "bg-rose-500" },
            { value: "high", label: "High", dotColor: "bg-[#FF5500]" },
            { value: "medium", label: "Medium", dotColor: "bg-amber-500" },
            { value: "low", label: "Low", dotColor: "bg-zinc-400" },
          ]}
        />

        <CustomSelect
          ariaLabel="Filter by Department"
          value={departmentFilter}
          onChange={setDepartmentFilter}
          options={[
            { value: "all", label: "Department: All" },
            ...departments.map((dept) => ({
              value: dept,
              label: dept,
            })),
          ]}
        />

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search train, coach, PNR..."
            className="w-full rounded-2xl border border-orange-200/60 dark:border-white/10 bg-[#FFF9F5] dark:bg-[#141720] pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-zinc-900 dark:text-white focus:border-[#FF5500] focus:bg-white dark:focus:bg-zinc-900 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Clean Ticket Cards */}
      <div className="space-y-3.5">
        {filteredAndSorted.map((item) => {
          const stInfo = statusPillMap[item.status] || statusPillMap[0];
          const sevKey = (item.severity || "medium").toLowerCase();
          const sevBadge =
            priorityBadgeMap[sevKey] || priorityBadgeMap.medium;
          const isBusy = updatingId === item.complaint_id;

          return (
            <div
              key={item.complaint_id}
              className="editorial-bento rounded-[24px] p-4 sm:p-6 space-y-3.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#FF5500]/30"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-zinc-950 dark:text-white">
                    {item.ticket_code || item.complaint_id}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 border border-zinc-200/70 dark:border-zinc-800">
                    <Train className="h-3 w-3 text-[#FF5500]" />
                    {item.train_number || "12951"} · Coach {item.coach || "B4"} ·
                    Seat {item.berth || "32"}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${sevBadge}`}
                  >
                    {item.severity}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stInfo.style}`}
                  >
                    {stInfo.label}
                  </span>
                  {(item.upvotes || 1) >= 2 && (
                    <span className="rounded-full bg-[#FF5500] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {item.upvotes} coach reports
                    </span>
                  )}
                </div>

                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  <strong className="text-zinc-800 dark:text-zinc-200">
                    {item.passenger_name}
                  </strong>{" "}
                  · Next Halt:{" "}
                  <strong className="text-[#FF5500]">
                    {item.next_station || "Kota Jn"}
                  </strong>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {item.description}
              </p>

              {/* Inline Override Dropdowns & Dispatch Buttons */}
              <div className="flex flex-col gap-3 border-t border-zinc-200/80 dark:border-zinc-800 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <CustomSelect
                    ariaLabel="Category"
                    size="sm"
                    value={item.category_type}
                    disabled={isBusy}
                    onChange={(val) =>
                      void handleInlinePatch(item.complaint_id, {
                        category_type: val,
                      })
                    }
                    options={categories.map((c) => ({
                      value: c.type,
                      label: c.type,
                    }))}
                  />

                  <CustomSelect
                    ariaLabel="Priority"
                    size="sm"
                    searchable={false}
                    value={sevKey}
                    disabled={isBusy}
                    onChange={(val) =>
                      void handleInlinePatch(item.complaint_id, {
                        severity: val,
                      })
                    }
                    options={[
                      {
                        value: "critical",
                        label: "Critical",
                        dotColor: "bg-rose-500",
                      },
                      {
                        value: "high",
                        label: "High",
                        dotColor: "bg-[#FF5500]",
                      },
                      {
                        value: "medium",
                        label: "Medium",
                        dotColor: "bg-amber-500",
                      },
                      { value: "low", label: "Low", dotColor: "bg-zinc-400" },
                    ]}
                  />

                  <CustomSelect
                    ariaLabel="Department"
                    size="sm"
                    value={item.department}
                    disabled={isBusy}
                    onChange={(val) =>
                      void handleInlinePatch(item.complaint_id, {
                        department: val,
                      })
                    }
                    options={departments.map((d) => ({
                      value: d,
                      label: d,
                    }))}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isBusy && (
                    <Loader2 className="h-4 w-4 animate-spin text-[#FF5500]" />
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void handleInlinePatch(item.complaint_id, { status: 1 })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5500] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E04B00] disabled:opacity-50 transition-colors"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Dispatch Team
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void handleInlinePatch(item.complaint_id, { status: 3 })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-50 transition-opacity"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Resolved
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void handleInlinePatch(item.complaint_id, { status: 2 })
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
