"use client";

import React from "react";

export function RankingLoader() {
  return (
    <div className="flex min-h-[calc(100vh-2rem)] flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center text-center">
        {/* Small blue grid/ranking mark */}
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563eb] text-white shadow-sm">
          <div className="grid grid-cols-2 gap-1">
            <span className="h-2 w-2 animate-pulse rounded-[2px] bg-white" />
            <span className="h-2 w-2 animate-pulse rounded-[2px] bg-white/70 [animation-delay:150ms]" />
            <span className="h-2 w-2 animate-pulse rounded-[2px] bg-white/70 [animation-delay:300ms]" />
            <span className="h-2 w-2 animate-pulse rounded-[2px] bg-white [animation-delay:450ms]" />
          </div>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-[#0f172a] dark:text-slate-100">
          Finding people for you
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#2563eb] dark:text-blue-400">
          Ranking profiles
        </p>
        <p className="mt-2 text-xs text-[#64748b] dark:text-slate-400">
          Ranking takes some time. Matching domain, stack, and background signals locally...
        </p>
      </div>
    </div>
  );
}
