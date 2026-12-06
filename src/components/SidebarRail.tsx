"use client";

import React from "react";
import {
  FileText,
  Users,
  Mail,
  CheckSquare,
  Sun,
  Moon,
  ShieldCheck,
} from "lucide-react";
import { ScreenId } from "@/types";

interface SidebarRailProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  draftCount: number;
  trackerCount: number;
}

export function SidebarRail({
  activeScreen,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  draftCount,
  trackerCount,
}: SidebarRailProps) {
  const navItems: {
    id: ScreenId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "onboarding", label: "Resume & Background", icon: FileText },
    { id: "people", label: "People (Ranked Founders)", icon: Users },
    {
      id: "messages",
      label: "Messages Composer",
      icon: Mail,
      badge: draftCount > 0 ? draftCount : undefined,
    },
    {
      id: "tracker",
      label: "Outreach Tracker",
      icon: CheckSquare,
      badge: trackerCount > 0 ? trackerCount : undefined,
    },
  ];

  return (
    <>
      {/* Desktop Left Vertical Icon Rail */}
      <aside className="sticky top-0 z-30 hidden h-screen w-14 shrink-0 flex-col items-center justify-between border-r border-[#e5e7eb] bg-white py-3.5 md:flex dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col items-center gap-5">
          {/* Mapped-inspired compact blue geometric brand mark */}
          <button
            onClick={() => onNavigate("people")}
            title="Proofr Outreach"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563eb] text-white shadow-sm transition hover:bg-[#1d4ed8]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="5" height="5" rx="1.2" fill="currentColor" />
              <rect x="9" y="2" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.65" />
              <rect x="2" y="9" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.65" />
              <rect x="9" y="9" width="5" height="5" rx="1.2" fill="currentColor" />
            </svg>
          </button>

          {/* Workflow navigation icons */}
          <nav className="flex flex-col items-center gap-2" aria-label="Primary">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeScreen === item.id ||
                (activeScreen === "ranking" && item.id === "people");

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-400"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {item.badge !== undefined && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563eb] px-1 text-[10px] font-semibold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom controls: Safe Test Mode indicator + Theme toggle */}
        <div className="flex flex-col items-center gap-2.5">
          <div
            title="Safe Test Mode Active: Emails only route to your own test inbox"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
          >
            <ShieldCheck className="h-4 w-4" />
          </div>

          <button
            onClick={onToggleDarkMode}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5e7eb] bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-[#e5e7eb] bg-white/95 px-2 backdrop-blur md:hidden dark:border-slate-800 dark:bg-[#111827]/95"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeScreen === item.id ||
            (activeScreen === "ranking" && item.id === "people");

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-label={item.label}
              className={`relative flex h-10 w-12 items-center justify-center rounded-lg transition-colors ${
                isActive
                  ? "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.badge !== undefined && (
                <span className="absolute right-1.5 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563eb] px-1 text-[10px] font-semibold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
        <button
          onClick={onToggleDarkMode}
          aria-label="Toggle theme"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 dark:text-slate-300"
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </nav>
    </>
  );
}
