"use client";

import React, { useState } from "react";
import {
  Calendar,
  Mail,
  ShieldCheck,
  ExternalLink,
  Trash2,
  Download,
  CornerUpRight,
} from "lucide-react";
import { OutreachRecord, OutreachStatus } from "@/types";

interface OutreachTrackerScreenProps {
  records: OutreachRecord[];
  onUpdateStatus: (
    id: string,
    status: OutreachStatus,
    scheduledDay?: string
  ) => void;
  onOpenComposer: (founderId: string) => void;
  onWriteFollowUp: (record: OutreachRecord) => void;
  onDeleteRecord: (id: string) => void;
  onEraseAll: () => void;
  onGoToPeople: () => void;
}

const STATUS_OPTIONS: OutreachStatus[] = [
  "Drafted",
  "Test Sent",
  "Scheduled",
  "Followed up",
  "Replied",
  "Meeting",
  "Bounced",
  "Closed",
];

const STATUS_STYLES: Record<OutreachStatus, string> = {
  Drafted:
    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  "Test Sent":
    "bg-[#eff6ff] text-[#2563eb] border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900",
  Scheduled:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900",
  "Followed up":
    "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900",
  Replied:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
  Meeting:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
  Bounced:
    "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900",
  Closed:
    "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
};

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const SLOT_OPTIONS = [
  "Mon · 9:30 AM IST",
  "Tue · 9:30 AM IST",
  "Wed · 10:00 AM IST",
  "Thu · 9:30 AM IST",
  "Fri · 10:30 AM IST",
];
const FOUR_DAYS_MS = 4 * 864e5;

function isFollowUpDue(r: OutreachRecord): boolean {
  if (r.status !== "Test Sent" || !r.testSentAt) return false;
  return Date.now() - new Date(r.testSentAt).getTime() > FOUR_DAYS_MS;
}

export function OutreachTrackerScreen({
  records,
  onUpdateStatus,
  onOpenComposer,
  onWriteFollowUp,
  onDeleteRecord,
  onEraseAll,
  onGoToPeople,
}: OutreachTrackerScreenProps) {
  const [confirmErase, setConfirmErase] = useState(false);

  const counts = {
    total: records.length,
    testSent: records.filter((r) => r.status === "Test Sent").length,
    replied: records.filter(
      (r) => r.status === "Replied" || r.status === "Meeting"
    ).length,
    bounced: records.filter((r) => r.status === "Bounced").length,
    followUpDue: records.filter(isFollowUpDue).length,
  };

  const handleExportCsv = () => {
    const cell = (v: unknown) => {
      let s = String(v ?? "");
      if (/^[=+\-@]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const rows = [
      ["Founder", "Company", "Email", "Subject", "Status", "Updated", "Mode"],
      ...records.map((r) => [
        r.founderName,
        r.company,
        r.testEmailUsed,
        r.subject,
        r.status,
        r.updatedAt,
        "safe-test",
      ]),
    ]
      .map((r) => r.map(cell).join(","))
      .join("\n");

    const blob = new Blob([rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "outreach-tracker.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0f172a] dark:text-white">
            Track Outreach
          </h1>
          <p className="mt-0.5 text-sm text-[#64748b] dark:text-slate-400">
            Manage drafted, test-sent, and scheduled Indian founder outreach in Safe Test Mode
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {records.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-medium text-[#0f172a] hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          )}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            All sends routed to your test inbox only
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Total Tracked", value: counts.total },
          { label: "Test Sent", value: counts.testSent },
          { label: "Replied / Meeting", value: counts.replied },
          { label: "Bounced", value: counts.bounced },
          { label: "Follow-ups Due", value: counts.followUpDue },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[#e5e7eb] bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="text-xs font-medium text-[#64748b] dark:text-slate-400">
              {kpi.label}
            </div>
            <div className="mt-1 text-2xl font-semibold text-[#0f172a] dark:text-white">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Outreach Table */}
      <div className="mt-6 overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        {records.length === 0 ? (
          <div className="py-14 text-center">
            <Mail className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-medium text-[#0f172a] dark:text-slate-200">
              No outreach records yet
            </p>
            <p className="mt-1 text-xs text-[#64748b] dark:text-slate-400">
              Select founders in People and generate a grounded draft or run a Safe Test Send.
            </p>
            <button
              type="button"
              onClick={onGoToPeople}
              className="mt-4 rounded-lg bg-[#2563eb] px-4 py-2 text-xs font-medium text-white hover:bg-[#1d4ed8]"
            >
              Browse Ranked Founders
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e5e7eb] bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-[#64748b] dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                  <th className="px-4 py-3">Founder & Startup</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Window / Test Inbox</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb] dark:divide-slate-800">
                {records.map((rec) => {
                  const due = isFollowUpDue(rec);
                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#0f172a] dark:text-white">
                            {rec.founderName}
                          </span>
                          {due && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              Follow-up due
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#64748b] dark:text-slate-400">
                          {rec.company} · {rec.city}
                        </div>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3.5 text-xs text-[#0f172a] dark:text-slate-200">
                        {rec.subject}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={rec.status}
                          onChange={(e) =>
                            onUpdateStatus(
                              rec.id,
                              e.target.value as OutreachStatus
                            )
                          }
                          aria-label={`Status for ${rec.founderName}`}
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium focus:outline-none ${
                            STATUS_STYLES[rec.status]
                          }`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#64748b] dark:text-slate-400">
                        {rec.status === "Scheduled" || rec.scheduledDay ? (
                          <div className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                            <select
                              value={rec.scheduledDay || "Tue · 9:30 AM IST"}
                              onChange={(e) =>
                                onUpdateStatus(
                                  rec.id,
                                  "Scheduled",
                                  e.target.value
                                )
                              }
                              aria-label={`Schedule day for ${rec.founderName}`}
                              className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 focus:outline-none dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                            >
                              {SLOT_OPTIONS.map((slot) => (
                                <option key={slot} value={slot}>
                                  {slot}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <span className="font-mono text-[11px]">
                            → {rec.testEmailUsed}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#64748b] dark:text-slate-400">
                        {new Date(rec.updatedAt).toLocaleString("en-IN", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onWriteFollowUp(rec)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#e5e7eb] px-2.5 py-1 text-xs font-medium text-[#0f172a] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            title="Generate follow-up email"
                          >
                            <CornerUpRight className="h-3 w-3" />
                            Follow-up
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenComposer(rec.founderId)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#e5e7eb] px-2.5 py-1 text-xs font-medium text-[#2563eb] hover:bg-blue-50 dark:border-slate-700 dark:text-blue-400 dark:hover:bg-slate-800"
                          >
                            Open
                            <ExternalLink className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                            title="Remove record"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sending Window Day-by-Day Grid */}
      <div className="mt-6 rounded-xl border border-[#e5e7eb] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#0f172a] dark:text-white">
              Weekly Sending Window (IST)
            </h2>
            <p className="text-xs text-[#64748b] dark:text-slate-400">
              Optimal morning slots (9:30–10:30 AM IST) for Indian startup founder outreach
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (confirmErase) {
                onEraseAll();
                setConfirmErase(false);
              } else {
                setConfirmErase(true);
              }
            }}
            onBlur={() => setConfirmErase(false)}
            className="rounded-lg border border-[#e5e7eb] px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-slate-700 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            {confirmErase ? "Click again to erase all data" : "Erase my data"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {WEEK_DAYS.map((day) => {
            const dayRecords = records.filter((r) =>
              r.scheduledDay?.startsWith(day)
            );
            return (
              <div
                key={day}
                className="min-h-[110px] rounded-lg border border-[#e5e7eb] bg-[#f5f6fa] p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#0f172a] dark:text-slate-200">
                  <span>{day}</span>
                  <span className="text-[11px] font-normal text-[#64748b]">
                    {dayRecords.length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {dayRecords.map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onOpenComposer(rec.founderId)}
                      className="w-full rounded-md border border-[#e5e7eb] bg-white p-2 text-left text-[11px] shadow-xs hover:border-[#2563eb] dark:border-slate-700 dark:bg-slate-800"
                    >
                      <div className="font-semibold text-[#2563eb] dark:text-blue-400">
                        {rec.company}
                      </div>
                      <div className="truncate text-[#64748b] dark:text-slate-400">
                        {rec.founderName}
                      </div>
                    </button>
                  ))}
                  {dayRecords.length === 0 && (
                    <div className="pt-3 text-center text-[11px] text-slate-400">
                      Open slot
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
