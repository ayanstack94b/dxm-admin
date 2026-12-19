"use client";

import { Inbox, RefreshCw } from "lucide-react";

export default function EnquiriesHeader({ loading, refreshing, onRefresh }) {
  const isRefreshing = loading || refreshing;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Page title */}
      <div>
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-accent" />

          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            Communication Management
          </p>
        </div>

        <div className="mt-2 flex items-center gap-2.5">
          <Inbox size={23} className="text-accent" />

          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Contact Enquiries
          </h1>
        </div>

        <p className="mt-1 text-sm text-foreground-secondary">
          Manage incoming messages and track enquiry responses.
        </p>
      </div>

      {/* Refresh button */}
      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-border bg-surface px-3 py-2.5 text-xs font-semibold text-foreground transition-all duration-200 hover:border-accent/50 hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
      >
        <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />

        {isRefreshing ? "Refreshing..." : "Refresh"}
      </button>
    </div>
  );
}
