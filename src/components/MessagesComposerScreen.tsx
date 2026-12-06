"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ShieldCheck,
  Send,
  RotateCcw,
  Paperclip,
  CalendarClock,
  MapPin,
  Briefcase,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  Copy,
  ExternalLink,
} from "lucide-react";
import {
  EmailDraft,
  EmailTone,
  OutreachStatus,
  RankedFounder,
  SavedFounderEmail,
  UserProfile,
} from "@/types";

interface MessagesComposerScreenProps {
  profile: UserProfile;
  rankedFounders: RankedFounder[];
  drafts: Record<string, EmailDraft>;
  savedEmails: Record<string, SavedFounderEmail>;
  activeFounderId: string;
  onSelectFounder: (id: string) => void;
  onUpdateDraft: (founderId: string, patch: Partial<EmailDraft>) => void;
  onRegenerateDraft: (
    founderId: string,
    tone?: EmailTone,
    note?: string
  ) => void;
  onLogOutreach: (
    founderId: string,
    status: OutreachStatus,
    scheduledDay?: string
  ) => void;
}

const TONES: { id: EmailTone; label: string }[] = [
  { id: "direct", label: "Direct" },
  { id: "warm", label: "Warm" },
  { id: "brief", label: "Brief" },
];

export function MessagesComposerScreen({
  profile,
  rankedFounders,
  drafts,
  savedEmails,
  activeFounderId,
  onSelectFounder,
  onUpdateDraft,
  onRegenerateDraft,
  onLogOutreach,
}: MessagesComposerScreenProps) {
  const [testSentBanner, setTestSentBanner] = useState<string | null>(null);
  const [waitingForReturn, setWaitingForReturn] = useState(false);
  const openedAtRef = useRef<number | null>(null);
  const [scheduleDay, setScheduleDay] = useState("Tue · 9:30 AM IST");

  useEffect(() => {
    if (!waitingForReturn) return;

    const handleReturn = () => {
      const openedAt = openedAtRef.current;
      // Only auto-log if user actually spent a moment in the Gmail/mail tab
      if (openedAt && Date.now() - openedAt >= 1500) {
        setWaitingForReturn(false);
        openedAtRef.current = null;
        setTestSentBanner(null);
        onLogOutreach(activeFounderId, "Test Sent");
      }
    };

    window.addEventListener("focus", handleReturn);
    return () => window.removeEventListener("focus", handleReturn);
  }, [waitingForReturn, activeFounderId, onLogOutreach]);

  const activeRanked =
    rankedFounders.find((r) => r.founder.id === activeFounderId) ||
    rankedFounders[0];

  if (!activeRanked) {
    return (
      <div className="p-10 text-center text-sm text-[#64748b]">
        No founders available. Please check your profile settings.
      </div>
    );
  }

  const { founder, match } = activeRanked;
  const draft = drafts[founder.id];
  const savedEmail = savedEmails[founder.id];
  const targetEmail = (profile.testEmail || profile.email || "").trim();
  const wordCount = (draft?.body || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const buildSafePayload = () => {
    const safeSubject = `[Test] ${draft?.subject || ""}`;
    const safeBody = draft?.body || "";
    return { safeSubject, safeBody };
  };

  const getGmailUrl = () => {
    const { safeSubject, safeBody } = buildSafePayload();
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      targetEmail
    )}&su=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(
      safeBody
    )}`;
  };

  const getMailtoUrl = () => {
    const { safeSubject, safeBody } = buildSafePayload();
    return `mailto:${(targetEmail || "").trim()}?subject=${encodeURIComponent(
      safeSubject
    )}&body=${encodeURIComponent(safeBody)}`;
  };

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    mode: "gmail" | "mailto"
  ) => {
    if (!targetEmail || !targetEmail.includes("@")) {
      e.preventDefault();
      setTestSentBanner(
        "Please enter a valid Test Email on the Resume/Background screen first."
      );
      return;
    }
    openedAtRef.current = Date.now();
    setWaitingForReturn(true);
    setTestSentBanner(
      mode === "gmail"
        ? `Gmail opened addressed to ${targetEmail} — send your email there, and Track Outreach will update automatically when you return to this tab.`
        : `Mail app opened addressed to ${targetEmail} — send your email there, and Track Outreach will update automatically when you return.`
    );
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${targetEmail}\nSubject: ${draft?.subject || ""}\n\n${draft?.body || ""}`
      );
      setTestSentBanner("Email copied to clipboard.");
    } catch {
      setTestSentBanner("Clipboard copy was blocked by the browser.");
    }
  };

  const handleSchedule = () => {
    onLogOutreach(founder.id, "Scheduled", scheduleDay);
    setTestSentBanner(
      `Added to Outreach Tracker for ${scheduleDay} (Safe Test Mode).`
    );
  };

  const initials = founder.founderName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e7eb] pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0f172a] dark:text-white">
            Messages
          </h1>

          {/* Person Selector Dropdown */}
          <select
            value={founder.id}
            onChange={(e) => {
              setTestSentBanner(null);
              onSelectFounder(e.target.value);
            }}
            aria-label="Select founder"
            className="rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-sm font-medium text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100"
          >
            {rankedFounders.map((item) => {
              const hasDraft = Boolean(drafts[item.founder.id]);
              return (
                <option key={item.founder.id} value={item.founder.id}>
                  #{item.rank} {item.founder.founderName} — {item.founder.company}
                  {hasDraft ? " (Draft)" : ""}
                </option>
              );
            })}
          </select>
        </div>

        {/* Safe Test Mode Badge */}
        <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 sm:rounded-full sm:px-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>Safe Test Mode: Routes only to</span>
          <span className="break-all font-mono font-semibold">{targetEmail}</span>
        </div>
      </div>

      {testSentBanner && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{testSentBanner}</span>
          </div>
          {!waitingForReturn && (
            <a
              href={getGmailUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#2563eb] underline underline-offset-2 hover:text-[#1d4ed8] dark:text-blue-400"
            >
              No mail app? Open in Gmail
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}

      {/* Two-Column Split Workspace */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Pane: Editable Email Composer */}
        <div className="flex flex-col rounded-xl border border-[#e5e7eb] bg-white shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-[#111827]">
          {/* To / Safe routing header */}
          <div className="border-b border-[#e5e7eb] px-5 py-3 text-xs dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-medium text-[#64748b] dark:text-slate-400">
                  Test Recipient:{" "}
                </span>
                <span className="font-mono font-semibold text-[#0f172a] dark:text-slate-100">
                  {targetEmail}
                </span>
              </div>
              <span className="text-[11px] text-[#64748b] dark:text-slate-400">
                (Founder: {savedEmail?.email || founder.emailPattern} — disabled)
              </span>
            </div>
          </div>

          {/* Product Note Hook */}
          <div className="flex items-center gap-3 border-b border-[#e5e7eb] px-5 py-2.5 dark:border-slate-800">
            <label
              htmlFor="product-note"
              className="shrink-0 text-xs font-medium text-[#64748b] dark:text-slate-400"
            >
              Product note
            </label>
            <input
              id="product-note"
              type="text"
              value={draft?.note || ""}
              onChange={(e) => {
                const note = e.target.value;
                onUpdateDraft(founder.id, { note });
              }}
              onBlur={() =>
                onRegenerateDraft(founder.id, draft?.tone, draft?.note)
              }
              placeholder="One thing you noticed about their product (auto-included on blur)..."
              className="w-full bg-transparent text-xs text-[#0f172a] placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
            />
          </div>

          {/* Subject Line */}
          <div className="flex items-center gap-3 border-b border-[#e5e7eb] px-5 py-3 dark:border-slate-800">
            <label
              htmlFor="email-subject"
              className="text-xs font-medium text-[#64748b] dark:text-slate-400"
            >
              Subject
            </label>
            <input
              id="email-subject"
              type="text"
              value={draft?.subject || ""}
              onChange={(e) =>
                onUpdateDraft(founder.id, { subject: e.target.value })
              }
              className="w-full bg-transparent text-sm font-medium text-[#0f172a] focus:outline-none dark:text-white"
            />
          </div>

          {/* Tone, Attachment & Grounding Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e7eb] bg-slate-50/60 px-5 py-2 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex flex-wrap items-center gap-1.5">
              {TONES.map((t) => {
                const active = (draft?.tone || "direct") === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      onRegenerateDraft(founder.id, t.id, draft?.note)
                    }
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-[#2563eb] text-white"
                        : "border border-[#e5e7eb] bg-white text-[#64748b] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  onUpdateDraft(founder.id, {
                    attachResumeMention: !(draft?.attachResumeMention ?? true),
                  })
                }
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                  draft?.attachResumeMention ?? true
                    ? "border-[#2563eb]/30 bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
                    : "border-[#e5e7eb] bg-white text-[#64748b] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                <Paperclip className="h-3 w-3" />
                @ Resume
              </button>

              <button
                type="button"
                onClick={() =>
                  onRegenerateDraft(founder.id, draft?.tone, draft?.note)
                }
                className="inline-flex items-center gap-1 rounded-md border border-[#e5e7eb] bg-white px-2.5 py-1 text-xs font-medium text-[#64748b] transition hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <span className="text-[11px] text-[#64748b] dark:text-slate-400">
              {wordCount} words
            </span>
          </div>

          {/* Message Body */}
          <div className="flex-1 p-5">
            <textarea
              rows={13}
              value={draft?.body || ""}
              onChange={(e) =>
                onUpdateDraft(founder.id, { body: e.target.value })
              }
              className="h-full w-full resize-none bg-transparent text-sm leading-relaxed text-[#0f172a] focus:outline-none dark:text-slate-100"
            />
          </div>

          {/* Bottom Action Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] px-5 py-3.5 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={scheduleDay}
                onChange={(e) => setScheduleDay(e.target.value)}
                aria-label="Sending window"
                className="rounded-lg border border-[#e5e7eb] bg-white px-2.5 py-2 text-xs text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option>Mon · 9:30 AM IST</option>
                <option>Tue · 9:30 AM IST</option>
                <option>Wed · 10:00 AM IST</option>
                <option>Thu · 9:30 AM IST</option>
                <option>Fri · 10:30 AM IST</option>
              </select>
              <button
                type="button"
                onClick={handleSchedule}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-medium text-[#0f172a] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Schedule
              </button>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-medium text-[#64748b] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={getMailtoUrl()}
                onClick={(e) => handleLinkClick(e, "mailto")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2 text-xs font-medium text-[#64748b] transition hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Mail App (mailto)
              </a>
              <a
                href={getGmailUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => handleLinkClick(e, "gmail")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#1d4ed8]"
              >
                <Send className="h-3.5 w-3.5" />
                Test Send to My Inbox
              </a>
            </div>
          </div>
        </div>

        {/* Right Pane: Founder Profile & Experience Timeline */}
        <div className="rounded-xl border border-[#e5e7eb] bg-white p-5 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-sm font-semibold text-[#2563eb] dark:bg-blue-950/70 dark:text-blue-300">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#0f172a] dark:text-white">
                  {founder.founderName}
                </h2>
                <span className="rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-semibold text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300">
                  {match.totalScore}% match
                </span>
              </div>
              <p className="text-xs text-[#64748b] dark:text-slate-400">
                {founder.role} · {founder.company} ({founder.stage})
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-[#64748b] dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5" />
                <span>{founder.city}, India</span>
                <span>•</span>
                <span>{founder.sector}</span>
              </div>
            </div>
          </div>

          <p className="mt-4 rounded-lg bg-[#f5f6fa] p-3 text-xs leading-relaxed text-[#0f172a] dark:bg-slate-900 dark:text-slate-300">
            {founder.bio}
          </p>

          {/* Shared Match Highlights */}
          <div className="mt-5">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748b] dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-[#2563eb]" />
              Shared Facts Used in Draft
            </div>
            <div className="flex flex-wrap gap-1.5">
              {match.reasons.map((reason) => (
                <span
                  key={reason}
                  className="rounded-md bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
                >
                  {reason}
                </span>
              ))}
            </div>
          </div>

          {/* Experience Timeline */}
          <div className="mt-5">
            <div className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748b] dark:text-slate-400">
              <Briefcase className="h-3.5 w-3.5" />
              Career Timeline
            </div>
            <div className="space-y-3.5 border-l-2 border-[#e5e7eb] pl-4 dark:border-slate-800">
              {founder.experienceTimeline.map((item, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#2563eb] dark:border-[#111827]" />
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0f172a] dark:text-slate-100">
                      {item.role} · {item.company}
                    </span>
                    <span className="text-[11px] text-[#64748b] dark:text-slate-400">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64748b] dark:text-slate-400">
                    {item.highlight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="mt-5 border-t border-[#e5e7eb] pt-4 dark:border-slate-800">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748b] dark:text-slate-400">
              <GraduationCap className="h-3.5 w-3.5" />
              Education & Tech Stack
            </div>
            <div className="flex flex-wrap gap-1.5">
              {founder.education.map((edu) => (
                <span
                  key={edu}
                  className="rounded border border-[#e5e7eb] px-2 py-0.5 text-[11px] text-[#0f172a] dark:border-slate-700 dark:text-slate-300"
                >
                  {edu}
                </span>
              ))}
              {founder.techStack.slice(0, 5).map((tech) => (
                <span
                  key={tech}
                  className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
