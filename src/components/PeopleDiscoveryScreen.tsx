"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Table as TableIcon,
  LayoutGrid,
  Sparkles,
  Check,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { RankedFounder, SavedEmailStatus, SavedFounderEmail, Sector } from "@/types";
import { FounderProfileDrawer } from "./FounderProfileDrawer";

interface PeopleDiscoveryScreenProps {
  rankedFounders: RankedFounder[];
  selectedIds: string[];
  savedEmails: Record<string, SavedFounderEmail>;
  customDomains: Record<string, string>;
  knownPatterns: Record<string, string>;
  onSaveEmail: (founderId: string, email: string, status: SavedEmailStatus) => void;
  onSaveDomain: (companyKey: string, domain: string) => void;
  onSavePattern: (companyKey: string, pattern: string) => void;
  onToggleSelect: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
  onClearSelection: () => void;
  onGenerateEmails: (ids: string[]) => void;
  onViewAllDrafts: () => void;
}

const SECTORS: ("All" | Sector)[] = [
  "All",
  "Applied AI",
  "DevTools",
  "B2B SaaS",
  "Fintech",
  "Consumer AI",
];

export function PeopleDiscoveryScreen({
  rankedFounders,
  selectedIds,
  savedEmails,
  customDomains,
  knownPatterns,
  onSaveEmail,
  onSaveDomain,
  onSavePattern,
  onToggleSelect,
  onSelectAll,
  onClearSelection,
  onGenerateEmails,
  onViewAllDrafts,
}: PeopleDiscoveryScreenProps) {
  const [viewMode, setViewMode] = useState<"table" | "dossier">("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState<"All" | Sector>("All");
  const [cityFilter, setCityFilter] = useState<string>("All");
  const [activeProfile, setActiveProfile] = useState<RankedFounder | null>(null);

  const cities = useMemo(() => {
    const unique = Array.from(
      new Set(rankedFounders.map((r) => r.founder.city))
    ).sort();
    return ["All", ...unique];
  }, [rankedFounders]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedFounders.filter(({ founder, match }) => {
      if (sectorFilter !== "All" && founder.sector !== sectorFilter) {
        return false;
      }
      if (cityFilter !== "All" && founder.city !== cityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        founder.founderName.toLowerCase().includes(q) ||
        founder.company.toLowerCase().includes(q) ||
        founder.role.toLowerCase().includes(q) ||
        founder.city.toLowerCase().includes(q) ||
        founder.techStack.some((t) => t.toLowerCase().includes(q)) ||
        match.reasons.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [rankedFounders, searchQuery, sectorFilter, cityFilter]);

  const allFilteredSelected =
    filtered.length > 0 &&
    filtered.every((r) => selectedIds.includes(r.founder.id));

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-7 pb-24">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0f172a] dark:text-white">
            People
          </h1>
          <p className="mt-0.5 text-sm text-[#64748b] dark:text-slate-400">
            {filtered.length} Indian startup founders ranked for you
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Segmented Table / Dossier switcher */}
          <div className="inline-flex rounded-lg border border-[#e5e7eb] bg-white p-0.5 dark:border-slate-800 dark:bg-[#111827]">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === "table"
                  ? "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
                  : "text-[#64748b] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("dossier")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === "dossier"
                  ? "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
                  : "text-[#64748b] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Dossier
            </button>
          </div>

          <button
            type="button"
            onClick={onViewAllDrafts}
            className="rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2 text-xs font-medium text-[#0f172a] shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            View all drafts
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="mt-5 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search founders, startups, tech stack (e.g. TypeScript, Sarvam, Bengaluru)..."
              className="w-full rounded-lg border border-[#e5e7eb] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f172a] placeholder:text-slate-400 focus:border-[#2563eb] focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-slate-100"
            />
          </div>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            aria-label="Filter by city"
            className="rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-slate-100"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Cities" : c}
              </option>
            ))}
          </select>
        </div>

        {/* Sector Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {SECTORS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectorFilter(sec)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                sectorFilter === sec
                  ? "bg-[#2563eb] text-white"
                  : "border border-[#e5e7eb] bg-white text-[#64748b] hover:bg-slate-50 hover:text-[#0f172a] dark:border-slate-800 dark:bg-[#111827] dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      {/* Table View */}
      {viewMode === "table" ? (
        <div className="mt-5 overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e5e7eb] bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-[#64748b] dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={() => {
                        if (allFilteredSelected) {
                          onClearSelection();
                        } else {
                          onSelectAll(filtered.map((r) => r.founder.id));
                        }
                      }}
                      aria-label="Select all visible founders"
                      className="h-4 w-4 rounded border-slate-300 text-[#2563eb] focus:ring-[#2563eb]"
                    />
                  </th>
                  <th className="w-14 px-3 py-3">Rank</th>
                  <th className="px-4 py-3">Person</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Startup</th>
                  <th className="px-4 py-3">Sector</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Why Match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb] dark:divide-slate-800">
                {filtered.map((item) => {
                  const { founder, match, rank } = item;
                  const isSelected = selectedIds.includes(founder.id);
                  const initials = founder.founderName
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("");

                  return (
                    <tr
                      key={founder.id}
                      className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                        isSelected ? "bg-[#eff6ff]/40 dark:bg-blue-950/20" : ""
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(founder.id)}
                          aria-label={`Select ${founder.founderName}`}
                          className="h-4 w-4 rounded border-slate-300 text-[#2563eb] focus:ring-[#2563eb]"
                        />
                      </td>
                      <td className="px-3 py-3.5 font-mono text-xs font-medium text-[#64748b] dark:text-slate-400">
                        #{rank}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-[11px] font-semibold text-[#2563eb] dark:bg-blue-950/70 dark:text-blue-300">
                            {initials}
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveProfile(item)}
                            className="font-medium text-[#2563eb] hover:underline dark:text-blue-400"
                          >
                            {founder.founderName}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#64748b] dark:text-slate-400">
                        {founder.role}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-[#0f172a] dark:text-slate-100">
                          {founder.company}
                        </div>
                        <div className="text-[11px] text-[#64748b] dark:text-slate-400">
                          {founder.stage}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md border border-[#e5e7eb] bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {founder.sector}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#64748b] dark:text-slate-400">
                        {founder.city}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-semibold text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300">
                          {match.totalScore}%
                        </span>
                      </td>
                      <td className="max-w-xs px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {match.reasons.slice(0, 2).map((reason) => (
                            <span
                              key={reason}
                              className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[11px] text-[#0f172a] dark:bg-slate-800 dark:text-slate-300"
                            >
                              {reason}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-[#64748b] dark:text-slate-400">
              No founders match your current search or filter.
            </div>
          )}
        </div>
      ) : (
        /* Dossier Card View */
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const { founder, match, rank } = item;
            const isSelected = selectedIds.includes(founder.id);
            const initials = founder.founderName
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("");

            return (
              <div
                key={founder.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-5 shadow-sm transition dark:bg-[#111827] ${
                  isSelected
                    ? "border-[#2563eb] ring-1 ring-[#2563eb]/30"
                    : "border-[#e5e7eb] hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eff6ff] text-xs font-semibold text-[#2563eb] dark:bg-blue-950/70 dark:text-blue-300">
                        {initials}
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => setActiveProfile(item)}
                          className="text-left text-sm font-semibold text-[#2563eb] hover:underline dark:text-blue-400"
                        >
                          {founder.founderName}
                        </button>
                        <p className="text-xs text-[#64748b] dark:text-slate-400">
                          {founder.role} · {founder.company}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSelect(founder.id)}
                      aria-label={`Select ${founder.founderName}`}
                      className={`flex h-5 w-5 items-center justify-center rounded border transition ${
                        isSelected
                          ? "border-[#2563eb] bg-[#2563eb] text-white"
                          : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800"
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#0f172a] dark:text-slate-300">
                    {founder.tagline}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#64748b] dark:text-slate-400">
                    <span className="font-mono font-semibold text-[#0f172a] dark:text-slate-200">
                      #{rank}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-0.5">
                      <MapPin className="h-3 w-3" />
                      {founder.city}
                    </span>
                    <span>•</span>
                    <span>{founder.stage}</span>
                    <span>•</span>
                    <span className="font-semibold text-[#2563eb] dark:text-blue-400">
                      {match.totalScore}% match
                    </span>
                  </div>

                  <div className="mt-3 space-y-1">
                    {match.reasons.slice(0, 2).map((r) => (
                      <div
                        key={r}
                        className="flex items-center gap-1.5 text-[11px] text-[#64748b] dark:text-slate-400"
                      >
                        <Sparkles className="h-3 w-3 shrink-0 text-[#2563eb]" />
                        <span className="truncate">{r}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#e5e7eb] pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveProfile(item)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#64748b] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    View Profile
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onGenerateEmails([founder.id])}
                    className="rounded-md bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#2563eb] hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                  >
                    Draft Email
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Selection Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-16 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-[#e5e7eb] bg-white px-4 py-2.5 shadow-lg md:bottom-5 md:w-auto md:justify-start md:gap-4 md:px-5 dark:border-slate-700 dark:bg-[#111827]">
          <span className="text-xs font-semibold text-[#0f172a] dark:text-white">
            {selectedIds.length} selected
          </span>
          <button
            type="button"
            onClick={onClearSelection}
            className="text-xs font-medium text-[#64748b] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200"
          >
            Clear selection
          </button>
          <button
            type="button"
            onClick={() => onGenerateEmails(selectedIds)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-[#1d4ed8]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Generate emails
          </button>
        </div>
      )}

      {/* Profile Drawer */}
      <FounderProfileDrawer
        ranked={activeProfile}
        savedEmail={activeProfile ? savedEmails[activeProfile.founder.id] : undefined}
        customDomain={
          activeProfile
            ? customDomains[activeProfile.founder.id.split("--")[0]]
            : undefined
        }
        knownPattern={
          activeProfile
            ? knownPatterns[activeProfile.founder.id.split("--")[0]]
            : undefined
        }
        onSaveEmail={onSaveEmail}
        onSaveDomain={onSaveDomain}
        onSavePattern={onSavePattern}
        onClose={() => setActiveProfile(null)}
        onDraftEmail={(founderId) => {
          setActiveProfile(null);
          onGenerateEmails([founderId]);
        }}
      />
    </div>
  );
}
