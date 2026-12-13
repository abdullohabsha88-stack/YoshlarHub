import React from 'react';

export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden p-5 space-y-3.5 animate-pulse"
    >
      <div className="h-32 w-full rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-3 w-full rounded bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-3 w-2/3 rounded bg-slate-200/80 dark:bg-slate-800/80" />
    </div>
  );
}
