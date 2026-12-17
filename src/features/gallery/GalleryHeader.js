"use client";

import { Images, Upload, RefreshCw } from "lucide-react";

export default function GalleryHeader({
  onUpload,
  onRefresh,
  refreshing = false,
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Heading */}
      <div>
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-accent" />

          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            Website Content
          </p>
        </div>

        <div className="mt-2 flex items-center gap-2.5">
          <Images size={23} className="text-accent" />

          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Gallery Management
          </h1>
        </div>

        <p className="mt-1 text-sm text-foreground-secondary">
          Manage event photographs and standalone collections across DXM India.
        </p>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>

        <button
          type="button"
          onClick={onUpload}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Upload size={15} />
          Upload Photos
        </button>
      </div>
    </div>
  );
}
