"use client";

import { Images, Upload, RefreshCw } from "lucide-react";

export default function GalleryHome() {
  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-px w-5 bg-accent" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
              Website Content
            </p>
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Gallery Management
          </h1>

          <p className="mt-1 text-sm text-foreground-secondary">
            Manage photographs from DXM India events and standalone collections.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground-secondary opacity-50"
          >
            <RefreshCw size={14} />
            Refresh
          </button>

          <button
            type="button"
            disabled
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white opacity-50"
          >
            <Upload size={15} />
            Upload Photos
          </button>
        </div>
      </div>

      {/* Initial placeholder */}
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-5 py-12 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-background text-accent">
          <Images size={27} />
        </div>

        <h2 className="mt-4 text-base font-semibold text-foreground">
          Gallery workspace
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-foreground-secondary">
          Your event photographs and standalone collections will be managed
          here.
        </p>
      </div>
    </section>
  );
}
