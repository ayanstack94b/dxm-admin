"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, LayoutDashboard } from "lucide-react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("DXM Admin Error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-12 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-lg">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
          <AlertTriangle size={32} strokeWidth={1.7} />
        </div>

        <h1 className="mt-6 text-xl font-semibold">Something went wrong</h1>

        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          An unexpected error occurred while loading this page. Please try
          again.
        </p>

        <p className="mt-5 text-xs text-foreground-muted">
          DXM INDIA · ADMIN PORTAL
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:bg-surface-elevated"
          >
            <LayoutDashboard size={16} />
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
