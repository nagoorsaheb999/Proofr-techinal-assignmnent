"use client";

import React, { useEffect, useMemo, useState } from "react";
import { DUMMY_STARTUPS, INDIAN_STARTUPS } from "@/data/startups";
import {
  BLANK_USER_PROFILE,
  DEFAULT_USER_PROFILE,
  DEMO_RESUME_TEXT,
  parseResumeText,
} from "@/lib/resumeParser";
import { rankFounders } from "@/lib/matcher";
import {
  generateFollowUpEmail,
  generateGroundedEmail,
} from "@/lib/emailGenerator";
import {
  EmailDraft,
  EmailTone,
  OutreachRecord,
  OutreachStatus,
  SavedEmailStatus,
  SavedFounderEmail,
  ScreenId,
  UserProfile,
} from "@/types";
import { SidebarRail } from "@/components/SidebarRail";
import { OnboardingScreen } from "@/components/OnboardingScreen";
import { RankingLoader } from "@/components/RankingLoader";
import { PeopleDiscoveryScreen } from "@/components/PeopleDiscoveryScreen";
import { MessagesComposerScreen } from "@/components/MessagesComposerScreen";
import { OutreachTrackerScreen } from "@/components/OutreachTrackerScreen";

const STORAGE_KEYS = {
  profile: "proofr_outreach_profile_v1",
  drafts: "proofr_outreach_drafts_v1",
  records: "proofr_outreach_records_v1",
  emails: "proofr_outreach_emails_v1",
  domains: "proofr_outreach_domains_v1",
  patterns: "proofr_outreach_patterns_v1",
  demo: "proofr_outreach_demo_v1",
  darkMode: "proofr_outreach_dark_v1",
};

export default function HomePage() {
  const [hydrated, setHydrated] = useState(false);
  const [activeScreen, setActiveScreen] = useState<ScreenId>("onboarding");
  const [darkMode, setDarkMode] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  const [profile, setProfile] = useState<UserProfile>(BLANK_USER_PROFILE);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, EmailDraft>>({});
  const [records, setRecords] = useState<OutreachRecord[]>([]);
  const [savedEmails, setSavedEmails] = useState<
    Record<string, SavedFounderEmail>
  >({});
  const [customDomains, setCustomDomains] = useState<Record<string, string>>(
    {}
  );
  const [knownPatterns, setKnownPatterns] = useState<Record<string, string>>(
    {}
  );
  const [activeFounderId, setActiveFounderId] = useState<string>(
    INDIAN_STARTUPS[0].id
  );

  // Start fresh on every page load/refresh (only restore dark mode preference)
  useEffect(() => {
    try {
      const savedDark = localStorage.getItem(STORAGE_KEYS.darkMode);
      if (savedDark === "true") setDarkMode(true);
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(drafts));
  }, [drafts, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records));
  }, [records, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.emails, JSON.stringify(savedEmails));
  }, [savedEmails, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.domains, JSON.stringify(customDomains));
  }, [customDomains, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.patterns, JSON.stringify(knownPatterns));
  }, [knownPatterns, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.demo, String(isDemo));
  }, [isDemo, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.darkMode, String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode, hydrated]);

  const dataset = isDemo ? DUMMY_STARTUPS : INDIAN_STARTUPS;

  const rankedFounders = useMemo(
    () => rankFounders(profile, dataset),
    [profile, dataset]
  );

  const handleStartRanking = () => {
    setActiveScreen("ranking");
    setTimeout(() => {
      setActiveScreen("people");
    }, 950);
  };

  const handleStartDemo = () => {
    setIsDemo(true);
    const demoProfile = parseResumeText(DEMO_RESUME_TEXT, "demo_profile.txt", {
      testEmail: profile.testEmail || "asha.verma@example.com",
      preferredCity: "Bengaluru",
      goal: "a software engineering internship",
    });
    setProfile(demoProfile);
    setDrafts({});
    setSelectedIds([]);
    setActiveFounderId(DUMMY_STARTUPS[0].id);
    handleStartRanking();
  };

  const handleExitDemo = () => {
    setIsDemo(false);
    setProfile(BLANK_USER_PROFILE);
    setDrafts({});
    setSelectedIds([]);
    setActiveFounderId(INDIAN_STARTUPS[0].id);
  };

  const ensureDraftsForFounders = (ids: string[]) => {
    const nextDrafts = { ...drafts };

    for (const id of ids) {
      const ranked = rankedFounders.find((r) => r.founder.id === id);
      if (!ranked) continue;

      if (!nextDrafts[id]) {
        nextDrafts[id] = generateGroundedEmail(profile, ranked, {
          attachResumeMention: true,
        });
      }
    }

    setDrafts(nextDrafts);
  };

  const handleGenerateEmails = (ids: string[]) => {
    if (ids.length === 0) return;
    ensureDraftsForFounders(ids);
    setActiveFounderId(ids[0]);
    setActiveScreen("messages");
  };

  const handleOpenComposer = (founderId: string) => {
    ensureDraftsForFounders([founderId]);
    setActiveFounderId(founderId);
    setActiveScreen("messages");
  };

  const handleWriteFollowUp = (record: OutreachRecord) => {
    const follow = generateFollowUpEmail(profile, record);
    setDrafts((prev) => ({
      ...prev,
      [record.founderId]: {
        founderId: record.founderId,
        subject: follow.subject,
        body: follow.body,
        tone: prev[record.founderId]?.tone || "direct",
        note: prev[record.founderId]?.note || "",
        attachResumeMention: false,
        isFollowUp: true,
        updatedAt: new Date().toISOString(),
      },
    }));
    setActiveFounderId(record.founderId);
    setActiveScreen("messages");
  };

  const handleUpdateDraft = (founderId: string, patch: Partial<EmailDraft>) => {
    const ranked = rankedFounders.find((r) => r.founder.id === founderId);
    const current =
      drafts[founderId] ||
      (ranked
        ? generateGroundedEmail(profile, ranked, { attachResumeMention: true })
        : undefined);
    if (!current) return;

    let updated: EmailDraft = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };

    if (
      patch.attachResumeMention !== undefined &&
      ranked &&
      patch.body === undefined
    ) {
      updated = generateGroundedEmail(profile, ranked, {
        tone: current.tone,
        note: current.note,
        attachResumeMention: patch.attachResumeMention,
      });
    }

    setDrafts((prev) => ({ ...prev, [founderId]: updated }));
  };

  const handleRegenerateDraft = (
    founderId: string,
    tone?: EmailTone,
    note?: string
  ) => {
    const ranked = rankedFounders.find((r) => r.founder.id === founderId);
    if (!ranked) return;
    const prevDraft = drafts[founderId];
    const fresh = generateGroundedEmail(profile, ranked, {
      tone: tone ?? prevDraft?.tone ?? "direct",
      note: note ?? prevDraft?.note ?? "",
      attachResumeMention: prevDraft?.attachResumeMention ?? true,
    });
    setDrafts((prev) => ({ ...prev, [founderId]: fresh }));
  };

  const handleLogOutreach = (
    founderId: string,
    status: OutreachStatus,
    scheduledDay?: string
  ) => {
    const ranked = rankedFounders.find((r) => r.founder.id === founderId);
    if (!ranked) return;

    const draft =
      drafts[founderId] ||
      generateGroundedEmail(profile, ranked, { attachResumeMention: true });
    const now = new Date().toISOString();

    setRecords((prev) => {
      const existingIdx = prev.findIndex((r) => r.founderId === founderId);
      const updatedRecord: OutreachRecord = {
        id:
          existingIdx >= 0 ? prev[existingIdx].id : `${founderId}-${Date.now()}`,
        founderId,
        founderName: ranked.founder.founderName,
        company: ranked.founder.company,
        sector: ranked.founder.sector,
        city: ranked.founder.city,
        subject: draft.subject,
        body: draft.body,
        status,
        testEmailUsed: profile.testEmail || profile.email,
        scheduledDay:
          scheduledDay ??
          (existingIdx >= 0 ? prev[existingIdx].scheduledDay : undefined),
        updatedAt: now,
        testSentAt:
          status === "Test Sent"
            ? now
            : existingIdx >= 0
            ? prev[existingIdx].testSentAt
            : undefined,
        followedAt: status === "Followed up" ? now : undefined,
      };

      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = updatedRecord;
        return copy;
      }
      return [updatedRecord, ...prev];
    });

    if (status === "Test Sent" || status === "Scheduled") {
      setActiveScreen("tracker");
    }
  };

  const handleUpdateRecordStatus = (
    id: string,
    status: OutreachStatus,
    scheduledDay?: string
  ) => {
    const target = records.find((r) => r.id === id);
    if (status === "Bounced" && target) {
      setSavedEmails((prev) => {
        const copy = { ...prev };
        delete copy[target.founderId];
        return copy;
      });
    }
    setRecords((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextDay =
          scheduledDay ??
          (status === "Scheduled"
            ? r.scheduledDay || "Tue · 9:30 AM IST"
            : status === "Test Sent" || status === "Bounced"
            ? undefined
            : r.scheduledDay);
        return {
          ...r,
          status,
          scheduledDay: nextDay,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const handleEraseAll = () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setIsDemo(false);
    setProfile(BLANK_USER_PROFILE);
    setDrafts({});
    setRecords([]);
    setSavedEmails({});
    setCustomDomains({});
    setKnownPatterns({});
    setSelectedIds([]);
    setActiveScreen("onboarding");
  };

  return (
    <div className="flex min-h-screen bg-[#f5f6fa] text-[#0f172a] dark:bg-[#0b0f19] dark:text-slate-100">
      <SidebarRail
        activeScreen={activeScreen}
        onNavigate={(screen) => {
          if (screen === "messages" && !drafts[activeFounderId]) {
            ensureDraftsForFounders([activeFounderId]);
          }
          setActiveScreen(screen);
        }}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        draftCount={0}
        trackerCount={records.filter((r) => r.status !== "Drafted").length}
      />

      <main className="min-w-0 flex-1 overflow-x-hidden pb-16 md:pb-0">
        {activeScreen === "onboarding" && (
          <OnboardingScreen
            profile={profile}
            onUpdateProfile={setProfile}
            onContinue={handleStartRanking}
            isDemo={isDemo}
            onStartDemo={handleStartDemo}
            onExitDemo={handleExitDemo}
          />
        )}

        {activeScreen === "ranking" && <RankingLoader />}

        {activeScreen === "people" && (
          <PeopleDiscoveryScreen
            rankedFounders={rankedFounders}
            selectedIds={selectedIds}
            savedEmails={savedEmails}
            customDomains={customDomains}
            knownPatterns={knownPatterns}
            onSaveEmail={(founderId: string, email: string, status: SavedEmailStatus) =>
              setSavedEmails((prev) => ({
                ...prev,
                [founderId]: { email, status },
              }))
            }
            onSaveDomain={(companyKey: string, domain: string) =>
              setCustomDomains((prev) => ({ ...prev, [companyKey]: domain }))
            }
            onSavePattern={(companyKey: string, pattern: string) =>
              setKnownPatterns((prev) => ({ ...prev, [companyKey]: pattern }))
            }
            onToggleSelect={(id) =>
              setSelectedIds((prev) =>
                prev.includes(id)
                  ? prev.filter((item) => item !== id)
                  : [...prev, id]
              )
            }
            onSelectAll={(ids) => setSelectedIds(ids)}
            onClearSelection={() => setSelectedIds([])}
            onGenerateEmails={handleGenerateEmails}
            onViewAllDrafts={() => setActiveScreen("tracker")}
          />
        )}

        {activeScreen === "messages" && (
          <MessagesComposerScreen
            profile={profile}
            rankedFounders={rankedFounders}
            drafts={drafts}
            savedEmails={savedEmails}
            activeFounderId={activeFounderId}
            onSelectFounder={(id) => handleOpenComposer(id)}
            onUpdateDraft={handleUpdateDraft}
            onRegenerateDraft={handleRegenerateDraft}
            onLogOutreach={handleLogOutreach}
          />
        )}

        {activeScreen === "tracker" && (
          <OutreachTrackerScreen
            records={records}
            onUpdateStatus={handleUpdateRecordStatus}
            onOpenComposer={handleOpenComposer}
            onWriteFollowUp={handleWriteFollowUp}
            onDeleteRecord={(id) =>
              setRecords((prev) => prev.filter((r) => r.id !== id))
            }
            onEraseAll={handleEraseAll}
            onGoToPeople={() => setActiveScreen("people")}
          />
        )}
      </main>
    </div>
  );
}
