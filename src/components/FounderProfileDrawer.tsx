"use client";

import React, { useState } from "react";
import {
  X,
  MapPin,
  Building2,
  GraduationCap,
  Code2,
  Mail,
  Sparkles,
  ExternalLink,
  Briefcase,
  Check,
  Copy,
  Search,
} from "lucide-react";
import { RankedFounder, SavedEmailStatus, SavedFounderEmail } from "@/types";
import {
  cleanDomain,
  generateEmailPatterns,
  inferEmailPattern,
  isValidEmail,
} from "@/lib/emailGenerator";

interface FounderProfileDrawerProps {
  ranked: RankedFounder | null;
  savedEmail?: SavedFounderEmail;
  customDomain?: string;
  knownPattern?: string;
  onSaveEmail: (founderId: string, email: string, status: SavedEmailStatus) => void;
  onSaveDomain: (companyKey: string, domain: string) => void;
  onSavePattern: (companyKey: string, pattern: string) => void;
  onClose: () => void;
  onDraftEmail: (founderId: string) => void;
}

export function FounderProfileDrawer({
  ranked,
  savedEmail,
  customDomain,
  knownPattern,
  onSaveEmail,
  onSaveDomain,
  onSavePattern,
  onClose,
  onDraftEmail,
}: FounderProfileDrawerProps) {
  const [domainInput, setDomainInput] = useState("");
  const [mxStatus, setMxStatus] = useState<string>("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualStatus, setManualStatus] = useState<SavedEmailStatus>("guess");
  const [colleagueName, setColleagueName] = useState("");
  const [colleagueEmail, setColleagueEmail] = useState("");
  const [patternMsg, setPatternMsg] = useState("");
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  if (!ranked) return null;

  const { founder, match, rank } = ranked;
  const companyKey = founder.id.split("--")[0];
  const domain = customDomain ?? founder.domain ?? "";
  const initials = founder.founderName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  let candidates = generateEmailPatterns(founder.founderName, domain);
  if (knownPattern) {
    candidates = [...candidates].sort(
      (a, b) =>
        Number(b.pattern === knownPattern) - Number(a.pattern === knownPattern)
    );
  }

  const handleCheckMx = async () => {
    if (!domain) return;
    setMxStatus("Checking mail records...");
    try {
      const res = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`
      );
      const data = await res.json();
      const mx = (data.Answer || [])
        .filter((a: { type: number; data: string }) => a.type === 15)
        .map((a: { data: string }) =>
          a.data.split(" ").pop()?.replace(/\.$/, "")
        )
        .filter(Boolean);
      setMxStatus(
        mx.length
          ? `${domain} accepts mail (${mx.slice(0, 2).join(", ")}). Confirms domain, not individual mailbox.`
          : `${domain} has no MX mail record. Check the domain.`
      );
    } catch {
      setMxStatus("DNS lookup was blocked in this environment.");
    }
  };

  const handleCopy = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleInferPattern = () => {
    const inferred = inferEmailPattern(colleagueName, colleagueEmail);
    if (!inferred) {
      setPatternMsg("That address does not follow a standard name pattern.");
      return;
    }
    onSavePattern(companyKey, inferred);
    setPatternMsg(`Pattern detected: ${inferred}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/25 backdrop-blur-[1px]">
      <div
        className="flex h-full w-full max-w-xl flex-col border-l border-[#e5e7eb] bg-white shadow-xl dark:border-slate-800 dark:bg-[#111827]"
        role="dialog"
        aria-label={`${founder.founderName} Profile`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#e5e7eb] px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748b] dark:text-slate-400">
            <span className="rounded bg-[#eff6ff] px-2 py-0.5 font-semibold text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-400">
              Rank #{rank}
            </span>
            <span>•</span>
            <span>{founder.sector}</span>
            <span>•</span>
            <span>{founder.stage}</span>
            {founder.signal && (
              <>
                <span>•</span>
                <span className="text-[#0f172a] dark:text-slate-200">
                  {founder.signal}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close profile"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Header */}
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-sm font-semibold text-[#2563eb] dark:bg-blue-950/70 dark:text-blue-300">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold text-[#0f172a] dark:text-white">
                {founder.founderName}
              </h2>
              <p className="text-sm text-[#64748b] dark:text-slate-400">
                {founder.role} at{" "}
                <span className="font-medium text-[#0f172a] dark:text-slate-200">
                  {founder.company}
                </span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#64748b] dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {founder.city}, India
                </span>
                {domain && (
                  <a
                    href={`https://${domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#2563eb] hover:underline dark:text-blue-400"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    {domain}
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {founder.source && (
                  <a
                    href={founder.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#2563eb] hover:underline dark:text-blue-400"
                  >
                    Source ({founder.checked || "verified"})
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-3 py-1 text-sm font-semibold text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300">
                {match.totalScore}% match
              </div>
            </div>
          </div>

          {/* Company Focus */}
          <div className="rounded-lg border border-[#e5e7eb] bg-[#f5f6fa] p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="text-xs font-medium uppercase tracking-wider text-[#64748b] dark:text-slate-400">
              Company Focus
            </div>
            <p className="mt-1 text-sm font-medium text-[#0f172a] dark:text-slate-100">
              {founder.tagline}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#64748b] dark:text-slate-400">
              {founder.bio}
            </p>
          </div>

          {/* Exact Match Breakdown */}
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748b] dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-[#2563eb]" />
              Exact Match Breakdown
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: "Domain", value: match.domainScore, max: 35 },
                { label: "Tech Stack", value: match.techStackScore, max: 30 },
                { label: "Background", value: match.backgroundScore, max: 20 },
                { label: "Stage & City", value: match.stageFitScore, max: 15 },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-slate-800"
                >
                  <div className="text-[11px] text-[#64748b] dark:text-slate-400">
                    {metric.label}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#0f172a] dark:text-white">
                    {metric.value}
                    <span className="text-xs font-normal text-[#64748b]">
                      /{metric.max}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 space-y-1.5">
              {match.reasons.map((reason) => (
                <div
                  key={reason}
                  className="flex items-center gap-2 text-xs text-[#0f172a] dark:text-slate-200"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
                  {reason}
                </div>
              ))}
            </div>
          </div>

          {/* Career / Experience Timeline */}
          <div>
            <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748b] dark:text-slate-400">
              <Briefcase className="h-3.5 w-3.5" />
              Experience Timeline
            </div>
            <div className="space-y-4 border-l-2 border-[#e5e7eb] pl-4 dark:border-slate-800">
              {founder.experienceTimeline.map((item, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#2563eb] dark:border-[#111827]" />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm font-medium text-[#0f172a] dark:text-white">
                      {item.role} · {item.company}
                    </div>
                    <span className="text-xs text-[#64748b] dark:text-slate-400">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748b] dark:text-slate-400">
                    {item.highlight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Tech Stack */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748b] dark:text-slate-400">
                <GraduationCap className="h-3.5 w-3.5" />
                Education
              </div>
              <div className="flex flex-wrap gap-1.5">
                {founder.education.length > 0 ? (
                  founder.education.map((edu) => (
                    <span
                      key={edu}
                      className="rounded-md border border-[#e5e7eb] bg-slate-50 px-2 py-1 text-xs text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {edu}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#64748b]">Not in public sources</span>
                )}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748b] dark:text-slate-400">
                <Code2 className="h-3.5 w-3.5" />
                Tech Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {founder.techStack.map((tech) => {
                  const isShared = match.sharedSkills.some(
                    (s) => s.toLowerCase() === tech.toLowerCase()
                  );
                  return (
                    <span
                      key={tech}
                      className={`rounded-md px-2 py-1 text-xs font-medium ${
                        isShared
                          ? "bg-[#eff6ff] text-[#2563eb] ring-1 ring-[#2563eb]/20 dark:bg-blue-950/60 dark:text-blue-300"
                          : "border border-[#e5e7eb] bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {tech}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Email Finder & Pattern Inference */}
          <div className="rounded-xl border border-[#e5e7eb] p-4 space-y-3.5 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748b] dark:text-slate-400">
                <Mail className="h-3.5 w-3.5 text-[#2563eb]" />
                Email Finder (Disabled in Safe Test Mode)
              </div>
              {savedEmail && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  Saved ({savedEmail.status})
                </span>
              )}
            </div>

            {savedEmail && (
              <div className="flex items-center justify-between rounded-lg bg-[#f5f6fa] px-3 py-2 text-xs dark:bg-slate-900">
                <span className="font-mono font-medium text-[#0f172a] dark:text-slate-100">
                  {savedEmail.email}
                </span>
                <span className="text-[11px] text-[#64748b]">
                  {savedEmail.status === "published"
                    ? "Published"
                    : savedEmail.status === "verified"
                    ? "Verified"
                    : "Unverified guess"}
                </span>
              </div>
            )}

            {/* Published Inboxes */}
            {founder.inboxes && founder.inboxes.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#64748b]">
                  Published company inboxes:
                </div>
                {founder.inboxes.map((inbox) => (
                  <div
                    key={inbox.email}
                    className="flex items-center justify-between rounded-lg border border-[#e5e7eb] px-3 py-1.5 text-xs dark:border-slate-800"
                  >
                    <div>
                      <span className="font-mono text-[#0f172a] dark:text-slate-200">
                        {inbox.email}
                      </span>
                      <span className="ml-2 text-[11px] text-[#64748b]">
                        ({inbox.label})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveEmail(founder.id, inbox.email, "published")
                      }
                      className="text-xs font-medium text-[#2563eb] hover:underline"
                    >
                      Use
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Domain Input + MX Check */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={domainInput || domain}
                onChange={(e) => setDomainInput(e.target.value)}
                onBlur={() => {
                  const cleaned = cleanDomain(domainInput || domain);
                  if (cleaned !== domain) onSaveDomain(companyKey, cleaned);
                }}
                placeholder="company.com"
                className="flex-1 rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {domain && !founder.dummy && (
                <button
                  type="button"
                  onClick={handleCheckMx}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#e5e7eb] px-2.5 py-1.5 text-xs font-medium text-[#0f172a] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Search className="h-3 w-3" />
                  Check MX
                </button>
              )}
            </div>
            {mxStatus && (
              <p className="text-[11px] text-[#64748b] dark:text-slate-400">
                {mxStatus}
              </p>
            )}

            {/* Candidate Patterns */}
            {candidates.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] text-[#64748b]">
                  Likely patterns (guesses until verified):
                </div>
                <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
                  {candidates.map((c) => (
                    <div
                      key={c.email}
                      className="flex items-center justify-between rounded border border-[#e5e7eb] px-2.5 py-1 text-xs dark:border-slate-800"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[#0f172a] dark:text-slate-200">
                          {c.email}
                        </span>
                        {c.pattern === knownPattern && (
                          <span className="rounded bg-[#eff6ff] px-1.5 py-0.5 text-[10px] font-medium text-[#2563eb]">
                            Matches company pattern
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(c.email)}
                          className="text-slate-400 hover:text-[#0f172a] dark:hover:text-slate-200"
                          title="Copy"
                        >
                          {copiedEmail === c.email ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onSaveEmail(founder.id, c.email, "guess")
                          }
                          className="font-medium text-[#2563eb] hover:underline"
                        >
                          Use
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Infer Pattern from Colleague */}
            {domain && (
              <details className="text-xs">
                <summary className="cursor-pointer font-medium text-[#64748b] hover:text-[#0f172a] dark:text-slate-400">
                  Found someone else&apos;s email at {founder.company}? Infer pattern
                </summary>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={colleagueName}
                    onChange={(e) => setColleagueName(e.target.value)}
                    placeholder="Colleague full name"
                    className="rounded border border-[#e5e7eb] px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="email"
                    value={colleagueEmail}
                    onChange={(e) => setColleagueEmail(e.target.value)}
                    placeholder="Their published email"
                    className="rounded border border-[#e5e7eb] px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[11px] text-[#64748b]">{patternMsg}</span>
                  <button
                    type="button"
                    onClick={handleInferPattern}
                    className="rounded border border-[#e5e7eb] px-2.5 py-1 text-xs font-medium text-[#2563eb] hover:bg-blue-50 dark:border-slate-700"
                  >
                    Apply pattern
                  </button>
                </div>
              </details>
            )}

            {/* Manual Confirmed Address */}
            <div className="flex flex-wrap items-center gap-2 border-t border-[#e5e7eb] pt-2.5 dark:border-slate-800">
              <input
                type="email"
                value={manualEmail}
                onChange={(e) => setManualEmail(e.target.value)}
                placeholder="Save confirmed address..."
                className="flex-1 rounded border border-[#e5e7eb] px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
              <select
                value={manualStatus}
                onChange={(e) =>
                  setManualStatus(e.target.value as SavedEmailStatus)
                }
                aria-label="Email verification status"
                className="rounded border border-[#e5e7eb] px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="guess">Guess</option>
                <option value="published">Published</option>
                <option value="verified">Verified</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  if (isValidEmail(manualEmail)) {
                    onSaveEmail(founder.id, manualEmail.trim(), manualStatus);
                    setManualEmail("");
                  }
                }}
                className="rounded border border-[#e5e7eb] px-2.5 py-1.5 text-xs font-medium text-[#0f172a] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Save
              </button>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between border-t border-[#e5e7eb] px-6 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#e5e7eb] px-4 py-2 text-sm font-medium text-[#64748b] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onDraftEmail(founder.id)}
            className="rounded-lg bg-[#2563eb] px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#1d4ed8]"
          >
            Draft Grounded Email
          </button>
        </div>
      </div>
    </div>
  );
}
