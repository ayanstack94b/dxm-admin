"use client";

import { FileText, RefreshCw } from "lucide-react";

export default function ApplicationsHeader({ refreshing, loading, onRefresh }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-accent" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            Band Management
          </p>
        </div>

        <div className="mt-2 flex items-center gap-2.5">
          <FileText size={23} className="text-accent" />
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Band Applications
          </h1>
        </div>

        <p className="mt-1 text-sm text-foreground-secondary">
          Review touring inquiries and record label submissions.
        </p>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing || loading}
        className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-border bg-surface px-3 py-2.5 text-xs font-semibold text-foreground transition-all duration-200 hover:border-accent/50 hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
      >
        <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
        {refreshing ? "Refreshing..." : "Refresh"}
      </button>
    </div>
  );
}
