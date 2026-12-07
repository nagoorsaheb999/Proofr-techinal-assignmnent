"use client";

import React, { useRef, useState } from "react";
import {
  Upload,
  Plus,
  X,
  ArrowRight,
  FileText,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { UserProfile } from "@/types";
import {
  extractTextFromFile,
  parseResumeText,
  SAMPLE_RESUME_TEXT,
} from "@/lib/resumeParser";

interface OnboardingScreenProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onContinue: () => void;
  isDemo: boolean;
  onStartDemo: () => void;
  onExitDemo: () => void;
}

interface TagEditorProps {
  label: string;
  items: string[];
  placeholder: string;
  onChange: (items: string[]) => void;
}

function TagEditor({ label, items, placeholder, onChange }: TagEditorProps) {
  const [draft, setDraft] = useState("");

  const addTag = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!items.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...items, trimmed]);
    }
    setDraft("");
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-[#64748b] dark:text-slate-400">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-1 rounded-md bg-[#eff6ff] px-2 py-0.5 text-xs font-medium text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
          >
            {item}
            <button
              type="button"
              onClick={() => onChange(items.filter((i) => i !== item))}
              className="rounded hover:bg-blue-200/60 dark:hover:bg-blue-900"
              aria-label={`Remove ${item}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <div className="flex min-w-[140px] flex-1 items-center gap-1">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder={placeholder}
            className="w-full bg-transparent px-1 py-0.5 text-xs text-[#0f172a] placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          {draft.trim() && (
            <button
              type="button"
              onClick={addTag}
              className="rounded p-0.5 text-[#2563eb] hover:bg-blue-50 dark:hover:bg-slate-800"
              title="Add"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function OnboardingScreen({
  profile,
  onUpdateProfile,
  onContinue,
  isDemo,
  onStartDemo,
  onExitDemo,
}: OnboardingScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState(profile.rawResumeText || "");

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setIsParsing(true);
    try {
      const text = await extractTextFromFile(file);
      const parsed = parseResumeText(text, file.name, {
        testEmail: profile.testEmail,
      });
      onUpdateProfile(parsed);
      setPasteText(text);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not read this file. Try a text-based PDF, .txt, or paste your resume."
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleLoadSample = () => {
    setErrorMsg(null);
    const parsed = parseResumeText(SAMPLE_RESUME_TEXT, "sample_iitb_resume.txt", {
      testEmail: profile.testEmail || "aarav.sharma@iitb.ac.in",
      headline: "CS Undergrad @ IIT Bombay • Ex-Razorpay Intern • Full-Stack & AI Builder",
    });
    onUpdateProfile(parsed);
    setPasteText(SAMPLE_RESUME_TEXT);
  };

  const handleApplyPastedText = () => {
    if (!pasteText.trim()) return;
    const parsed = parseResumeText(pasteText, "pasted_resume.txt", {
      testEmail: profile.testEmail,
    });
    onUpdateProfile(parsed);
    setShowPasteBox(false);
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-3xl px-6 py-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-[#0f172a] dark:text-white">
            Hey, upload your resume.
          </h1>
          <p className="mt-2 text-sm text-[#64748b] dark:text-slate-400">
            We extract your skills, education, and projects locally in your browser to rank Indian startup founders for you.
          </p>
        </div>

        {/* Dashed Drag & Drop Upload Card */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className={`rounded-xl border-2 border-dashed bg-white p-7 text-center transition-colors dark:bg-[#111827] ${
            isDragging
              ? "border-[#2563eb] bg-[#eff6ff]/50 dark:bg-blue-950/20"
              : "border-[#cbd5e1] hover:border-[#94a3b8] dark:border-slate-700"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.md"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />

          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-400">
            <Upload className="h-5 w-5" />
          </div>

          <p className="text-sm font-medium text-[#0f172a] dark:text-slate-100">
            {isParsing ? (
              "Extracting resume signals..."
            ) : (
              <>
                Drag and drop your resume here, or{" "}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-semibold text-[#2563eb] underline underline-offset-2 hover:text-[#1d4ed8] dark:text-blue-400"
                >
                  upload
                </button>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-[#64748b] dark:text-slate-400">
            Supports PDF, TXT, or Markdown • Processed 100% locally
          </p>

          {profile.resumeFileName && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <FileText className="h-3.5 w-3.5 text-[#2563eb]" />
                Loaded: {profile.resumeFileName}
              </div>
              {profile.rawResumeText && (
                <button
                  type="button"
                  onClick={() => {
                    setPasteText(profile.rawResumeText);
                    setShowPasteBox((v) => !v);
                  }}
                  className="text-xs font-medium text-[#2563eb] underline underline-offset-2 hover:text-[#1d4ed8]"
                >
                  {showPasteBox ? "Hide extracted text" : "Inspect extracted text"}
                </button>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs">
            <button
              type="button"
              onClick={handleLoadSample}
              className="rounded-md border border-[#e5e7eb] bg-white px-3 py-1.5 font-medium text-[#0f172a] transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Load sample IITB resume
            </button>
            <button
              type="button"
              onClick={isDemo ? onExitDemo : onStartDemo}
              className="rounded-md border border-[#e5e7eb] bg-white px-3 py-1.5 font-medium text-[#2563eb] transition hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700"
            >
              {isDemo ? "Exit demo mode" : "Try demo (dummy data)"}
            </button>
            <button
              type="button"
              onClick={() => setShowPasteBox((v) => !v)}
              className="rounded-md border border-[#e5e7eb] bg-white px-3 py-1.5 font-medium text-[#64748b] transition hover:bg-slate-50 hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
            >
              {showPasteBox ? "Hide paste box" : "Or paste resume text"}
            </button>
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {showPasteBox && (
          <div className="mt-4 rounded-xl border border-[#e5e7eb] bg-white p-4 dark:border-slate-800 dark:bg-[#111827]">
            <label className="mb-1.5 block text-xs font-medium text-[#64748b] dark:text-slate-400">
              Paste raw resume text
            </label>
            <textarea
              rows={5}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste your education, internships, skills, and projects..."
              className="w-full rounded-lg border border-[#e5e7eb] bg-[#f5f6fa] p-2.5 text-xs text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={handleApplyPastedText}
                className="rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1d4ed8]"
              >
                Extract Facts
              </button>
            </div>
          </div>
        )}

        {/* Extracted & Editable Profile Facts */}
        <div className="mt-6 rounded-xl border border-[#e5e7eb] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0f172a] dark:text-white">
              Extracted Background & Signals
            </h2>
            <span className="text-xs text-[#64748b] dark:text-slate-400">
              Edit any field before ranking
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#64748b] dark:text-slate-400">
                Your Name
              </label>
              <input
                type="text"
                value={profile.name || ""}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, name: e.target.value })
                }
                className="w-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-[#64748b] dark:text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Your Test Email (Safe Test Mode)
              </label>
              <input
                type="email"
                value={profile.testEmail || ""}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, testEmail: e.target.value })
                }
                placeholder="you@domain.com"
                className="w-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#64748b] dark:text-slate-400">
                Preferred City
              </label>
              <input
                type="text"
                value={profile.preferredCity || ""}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, preferredCity: e.target.value })
                }
                placeholder="Bengaluru"
                className="w-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#64748b] dark:text-slate-400">
                What You Are Looking For
              </label>
              <input
                type="text"
                value={profile.goal || ""}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, goal: e.target.value })
                }
                placeholder="a founding full-stack internship"
                className="w-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#64748b] dark:text-slate-400">
                One-line Headline
              </label>
              <input
                type="text"
                value={profile.headline || ""}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, headline: e.target.value })
                }
                className="w-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <TagEditor
              label="Education"
              items={profile.education}
              placeholder="Add college or degree..."
              onChange={(education) =>
                onUpdateProfile({ ...profile, education })
              }
            />

            <TagEditor
              label="Experience / Internships"
              items={profile.pastCompanies}
              placeholder="Add role, internship, or company..."
              onChange={(pastCompanies) =>
                onUpdateProfile({ ...profile, pastCompanies })
              }
            />

            <TagEditor
              label="Skills & Tech Stack"
              items={profile.skills}
              placeholder="Add skill (e.g. Next.js, PyTorch)..."
              onChange={(skills) => onUpdateProfile({ ...profile, skills })}
            />

            <TagEditor
              label="Interests & Sectors"
              items={profile.interests}
              placeholder="Add sector (e.g. Applied AI, Fintech)..."
              onChange={(interests) =>
                onUpdateProfile({ ...profile, interests })
              }
            />

            <div className="sm:col-span-2">
              <TagEditor
                label="Flagship Projects / Highlights"
                items={profile.projects}
                placeholder="Add a key project bullet..."
                onChange={(projects) =>
                  onUpdateProfile({ ...profile, projects })
                }
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[#e5e7eb] pt-5 sm:flex-row dark:border-slate-800">
            <p className="text-xs text-[#64748b] dark:text-slate-400">
              All matching & email drafting runs locally. Real founder emailing is disabled.
            </p>
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#1d4ed8]"
            >
              Find Indian Founders
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
