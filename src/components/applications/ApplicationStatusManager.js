"use client";

import { AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";

export default function ApplicationStatusManager({
  application,
  nextStatus,
  setNextStatus,
  rejectionReason,
  setRejectionReason,
  updating,
  updateError,
  updateSuccess,
  onStatusUpdate,
}) {
  return (
    <footer className="shrink-0 border-t border-border bg-surface px-4 py-4 sm:px-6">
      <div className="mb-3 flex items-center gap-2">
        <div className="rounded-md bg-accent/10 p-1.5 text-accent">
          <CheckCircle2 size={15} />
        </div>

        <div>
          <h3 className="text-xs font-semibold text-foreground">
            Review application
          </h3>
          <p className="text-[10px] text-foreground-secondary">
            Update the internal application status.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="application-status"
            className="mb-1.5 block text-[10px] font-medium text-foreground-secondary"
          >
            Application status
          </label>

          <select
            id="application-status"
            value={nextStatus}
            onChange={(event) => {
              setNextStatus(event.target.value);
            }}
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-accent"
          >
            <option value="new">New</option>
            <option value="reviewing">Reviewing</option>
            <option value="replied">Replied</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onStatusUpdate}
          disabled={updating || nextStatus === application?.status}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {updating && <RefreshCw size={13} className="animate-spin" />}
          {updating ? "Saving..." : "Save status"}
        </button>
      </div>

      {nextStatus === "rejected" && (
        <div className="mt-3">
          <label
            htmlFor="rejection-reason"
            className="mb-1.5 block text-[10px] font-medium text-foreground-secondary"
          >
            Rejection reason (required)
          </label>

          <textarea
            id="rejection-reason"
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
            maxLength={500}
            rows={2}
            placeholder="Explain why this application is being rejected..."
            className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none placeholder:text-foreground-secondary/60 focus:border-accent"
          />

          <p className="mt-1 text-right text-[10px] text-foreground-secondary">
            {rejectionReason.length}/500
          </p>
        </div>
      )}

      {updateError && (
        <p
          role="alert"
          className="mt-2 flex items-center gap-2 text-[11px] text-error"
        >
          <AlertCircle size={13} />
          {updateError}
        </p>
      )}

      {updateSuccess && (
        <p
          role="status"
          className="mt-2 flex items-center gap-2 text-[11px] text-emerald-400"
        >
          <CheckCircle2 size={13} />
          {updateSuccess}
        </p>
      )}

      <p className="mt-3 text-[10px] leading-relaxed text-foreground-secondary">
        Marking an application as Replied means an admin has manually sent an
        email response. Accepting an application does not confirm a booking or
        record deal.
      </p>
    </footer>
  );
}
