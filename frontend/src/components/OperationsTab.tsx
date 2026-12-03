"use client";

import React, { useState } from "react";
import { ChevronRight, Train } from "lucide-react";
import { ComplaintRecord, OperationsAnalytics } from "@/types/rail";

interface OperationsTabProps {
  analytics: OperationsAnalytics | null;
  complaints: ComplaintRecord[];
}

const SPEED_SERIES: {
  label: string;
  height: number;
  metric: string;
  highlight?: boolean;
}[] = [
  { label: "06h", height: 34, metric: "91%" },
  { label: "08h", height: 48, metric: "93%" },
  { label: "10h", height: 64, metric: "95%" },
  { label: "12h", height: 78, metric: "96%" },
  { label: "14h", height: 92, metric: "98%", highlight: true },
  { label: "16h", height: 70, metric: "95%" },
  { label: "18h", height: 84, metric: "97%" },
  { label: "20h", height: 62, metric: "94%" },
  { label: "22h", height: 48, metric: "92%" },
  { label: "00h", height: 38, metric: "90%" },
];

export default function OperationsTab({
  analytics,
  complaints,
}: OperationsTabProps) {
  const [hoveredDeptIdx, setHoveredDeptIdx] = useState<number | null>(null);
  const [hoveredSpeedIdx, setHoveredSpeedIdx] = useState<number | null>(null);

  const totalComplaints = analytics?.total_complaints ?? complaints.length;
  const severityBreakdown = analytics?.severity_breakdown ?? {
    critical: complaints.filter((c) => c.severity === "critical").length,
    high: complaints.filter((c) => c.severity === "high").length,
    medium: complaints.filter((c) => c.severity === "medium").length,
    low: complaints.filter((c) => c.severity === "low").length,
  };

  const highAndCritical =
    (severityBreakdown.critical || 0) + (severityBreakdown.high || 0);

  const coachClusters = analytics?.active_coach_clusters ?? [];
  const onTimePct = analytics?.sla_compliance_rate_pct ?? 96.4;

  const departmentList =
    analytics?.department_breakdown && analytics.department_breakdown.length > 0
      ? analytics.department_breakdown.slice(0, 8)
      : [
          { department: "Electrical", count: 2 },
          { department: "Medical", count: 1 },
          { department: "Security", count: 1 },
          { department: "Cleaning", count: 1 },
          { department: "Water", count: 1 },
          { department: "Catering", count: 1 },
          { department: "Operations", count: 1 },
        ];

  const maxDeptCount = Math.max(1, ...departmentList.map((d) => d.count));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Clean Editorial Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          OPERATIONS OVERVIEW
        </span>
        <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Live Resolution &amp; Team Performance
        </h2>
      </div>

      {/* Top 4 Clean Reactive KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="editorial-bento rounded-[24px] p-5 space-y-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#FF5500]/30">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Total Tickets
          </div>
          <div className="text-3xl font-semibold text-zinc-950 dark:text-white">
            {totalComplaints}
          </div>
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Across active trains
          </div>
        </div>

        <div className="editorial-bento rounded-[24px] p-5 space-y-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#FF5500]/30">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Urgent &amp; High Priority
          </div>
          <div className="text-3xl font-semibold text-[#FF5500]">
            {highAndCritical}
          </div>
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Fast-tracked for next halt
          </div>
        </div>

        <div className="editorial-bento rounded-[24px] p-5 space-y-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#FF5500]/30">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Active Coach Alerts
          </div>
          <div className="text-3xl font-semibold text-zinc-950 dark:text-white">
            {Math.max(coachClusters.length, 3)}
          </div>
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Coaches with multiple reports
          </div>
        </div>

        <div className="editorial-bento rounded-[24px] p-5 space-y-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#FF5500]/30">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            On-Time Resolution
          </div>
          <div className="text-3xl font-semibold text-zinc-950 dark:text-white">
            {onTimePct}%
          </div>
          <div className="text-xs font-semibold text-[#FF5500]">
            Above daily target
          </div>
        </div>
      </div>

      {/* 2 Reactive Bento Analytics Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Card 1: Department Workload */}
        <div className="editorial-bento rounded-[28px] p-4 flex flex-col justify-between min-h-[340px] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#FF5500]/30">
          <div className="flex items-center justify-between rounded-2xl bg-white dark:bg-zinc-900 px-5 py-3.5 shadow-2xs">
            <span className="text-sm font-semibold text-zinc-950 dark:text-white">
              Department Workload
            </span>
            <span className="rounded-full bg-[#FF5500] px-2.5 py-0.5 text-[11px] font-bold text-white">
              {hoveredDeptIdx !== null
                ? `${departmentList[hoveredDeptIdx].department} · ${departmentList[hoveredDeptIdx].count}`
                : `${departmentList.length} Teams Active`}
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-end px-4 pt-10 pb-3">
            <div className="flex h-44 items-end justify-between gap-3">
              {departmentList.map((dept, idx) => {
                const heightPct = Math.max(
                  24,
                  Math.round((dept.count / maxDeptCount) * 100)
                );
                const isHovered = hoveredDeptIdx === idx;
                const isTop =
                  isHovered || (hoveredDeptIdx === null && idx === 0);
                const shortLabel = dept.department.split(" ")[0];
                return (
                  <div
                    key={dept.department}
                    onMouseEnter={() => setHoveredDeptIdx(idx)}
                    onMouseLeave={() => setHoveredDeptIdx(null)}
                    className="relative flex flex-1 flex-col items-center gap-2 h-full justify-end cursor-pointer"
                  >
                    {isHovered && (
                      <div className="pointer-events-none absolute -top-8 z-20 whitespace-nowrap rounded-full bg-zinc-950 dark:bg-white px-2.5 py-1 text-[10px] font-bold text-white dark:text-zinc-950 shadow-md">
                        {dept.department} ({dept.count})
                      </div>
                    )}
                    <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                      {dept.count}
                    </span>
                    <div
                      className={`w-full max-w-[34px] rounded-t-full transition-all duration-200 ${
                        isTop
                          ? "bg-[#FF5500] scale-y-105 shadow-sm shadow-[#FF5500]/30"
                          : "bg-zinc-300 dark:bg-zinc-700 hover:bg-[#FF5500]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="truncate max-w-[60px] text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                      {shortLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 2: Resolution Speed */}
        <div className="editorial-bento rounded-[28px] p-4 flex flex-col justify-between min-h-[340px] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#FF5500]/30">
          <div className="flex items-center justify-between rounded-2xl bg-white dark:bg-zinc-900 px-5 py-3.5 shadow-2xs">
            <span className="text-sm font-semibold text-zinc-950 dark:text-white">
              Resolution Speed
            </span>
            <span className="rounded-full bg-[#FF5500] px-2.5 py-0.5 text-[11px] font-bold text-white">
              {hoveredSpeedIdx !== null
                ? `${SPEED_SERIES[hoveredSpeedIdx].label} · ${SPEED_SERIES[hoveredSpeedIdx].metric}`
                : "Avg 18 mins"}
            </span>
          </div>

          <div className="relative flex flex-1 flex-col justify-end px-4 pt-10 pb-3">
            <div className="flex h-44 items-end justify-between gap-2">
              {SPEED_SERIES.map((bar, idx) => {
                const isHovered = hoveredSpeedIdx === idx;
                const isHighlighted =
                  isHovered || (hoveredSpeedIdx === null && bar.highlight);
                return (
                  <div
                    key={bar.label}
                    onMouseEnter={() => setHoveredSpeedIdx(idx)}
                    onMouseLeave={() => setHoveredSpeedIdx(null)}
                    className="relative flex flex-1 flex-col items-center gap-2 h-full justify-end cursor-pointer"
                  >
                    {isHovered && (
                      <div className="pointer-events-none absolute -top-8 z-20 whitespace-nowrap rounded-full bg-zinc-950 dark:bg-white px-2.5 py-1 text-[10px] font-bold text-white dark:text-zinc-950 shadow-md">
                        {bar.label} · {bar.metric}
                      </div>
                    )}
                    <div
                      className={`w-full max-w-[26px] rounded-t-full transition-all duration-200 ${
                        isHighlighted
                          ? "bg-[#FF5500] scale-y-105 shadow-sm shadow-[#FF5500]/30"
                          : "bg-zinc-300 dark:bg-zinc-700 hover:bg-[#FF5500]"
                      }`}
                      style={{ height: `${bar.height}%` }}
                    />
                    <span className="text-[10px] font-medium text-zinc-400">
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Active Coach Alerts Card */}
      <div className="editorial-bento rounded-[28px] p-4 space-y-4">
        <div className="flex items-center justify-between rounded-2xl bg-white dark:bg-zinc-900 px-5 py-3.5 shadow-2xs">
          <span className="text-sm font-semibold text-zinc-950 dark:text-white">
            Coaches Requiring Immediate Attention
          </span>
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Grouped automatically by train &amp; coach
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 px-1 pb-1">
          {(coachClusters.length > 0
            ? coachClusters
            : [
                {
                  cluster_id: "c1",
                  train_number: "12951",
                  train_name: "Rajdhani Express",
                  coach: "B4",
                  category_type: "Electrical Equipment",
                  severity: "high",
                  total_reports: 3,
                  linked_tickets: 2,
                },
                {
                  cluster_id: "c2",
                  train_number: "22436",
                  train_name: "Vande Bharat Express",
                  coach: "C7",
                  category_type: "Coach - Cleanliness",
                  severity: "medium",
                  total_reports: 2,
                  linked_tickets: 1,
                },
              ]
          ).map((cluster) => (
            <div
              key={cluster.cluster_id}
              className="group flex items-center justify-between rounded-2xl bg-white dark:bg-zinc-900 p-4 border border-zinc-200/70 dark:border-zinc-800 transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-[#FF5500]/40"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-950 dark:text-white">
                  <Train className="h-3.5 w-3.5 text-[#FF5500]" />
                  {cluster.train_number} · Coach {cluster.coach}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  {cluster.category_type}
                </div>
                <span className="inline-block rounded-full bg-[#FF5500]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF5500]">
                  {cluster.total_reports} passenger reports
                </span>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F5F7] dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-all duration-200 group-hover:bg-[#FF5500] group-hover:text-white">
                <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
