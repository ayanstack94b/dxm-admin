"use client";

import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import ApplicationCard from "./ApplicationCard";

function StatusBadge({ status }) {
  const styles = {
    new: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    reviewing: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    replied: "border-purple-500/20 bg-purple-500/10 text-purple-400",
    accepted: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    rejected: "border-red-500/20 bg-red-500/10 text-red-400",
  };

  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Unknown";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
        styles[status] ||
        "border-border bg-surface-elevated text-foreground-secondary"
      }`}
    >
      {label}
    </span>
  );
}

function getReminderState(application) {
  if (application.status !== "new" || !application.reminderDueAt) {
    return null;
  }

  const dueDate = new Date(application.reminderDueAt);

  if (Number.isNaN(dueDate.getTime())) return null;

  return dueDate.getTime() < Date.now() ? "Overdue" : "Pending";
}

export default function ApplicationsTable({
  applications,
  loading,
  error,
  hasFilters,
  clearFilters,
  pagination,
  setPagination,
  onSelectApplication,
  formatApplicationType,
  formatDate,
  getLocation,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-col gap-1 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Submitted applications
          </h2>
          <p className="mt-1 text-[11px] text-foreground-secondary">
            Select an application to inspect its details and update its status.
          </p>
        </div>
        <span className="text-xs text-foreground-secondary">
          {pagination.total} records
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="border-b border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {error}
        </div>
      )}

      {loading && applications.length === 0 ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-14 animate-pulse rounded-lg bg-surface-elevated"
            />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="px-5 py-16 text-center">
          <FileText
            size={28}
            className="mx-auto text-foreground-secondary/50"
          />
          <h3 className="mt-3 text-sm font-semibold text-foreground">
            No applications found
          </h3>
          <p className="mt-1 text-xs text-foreground-secondary">
            {hasFilters
              ? "Try changing or clearing your filters."
              : "New band applications will appear here."}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-xs font-semibold text-accent"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-border bg-background/50">
                <tr className="text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground-secondary">
                  <th className="px-5 py-3">Band</th>
                  <th className="px-4 py-3">Application</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Reminder</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {applications.map((application) => {
                  const reminderState = getReminderState(application);

                  return (
                    <tr
                      key={application._id}
                      className="transition-colors hover:bg-surface-elevated/50"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-foreground">
                          {application.bandName || "Unnamed band"}
                        </p>
                        <p className="mt-1 text-[11px] text-foreground-secondary">
                          {application.officialEmail || "No email provided"}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-xs text-foreground-secondary">
                        {formatApplicationType(application.applicationType)}
                      </td>

                      <td className="px-4 py-4 text-xs text-foreground-secondary">
                        {getLocation(application)}
                      </td>

                      <td className="px-4 py-4 text-xs text-foreground-secondary">
                        {formatDate(application.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        {reminderState ? (
                          <span
                            className={`text-[10px] font-semibold ${
                              reminderState === "Overdue"
                                ? "text-error"
                                : "text-foreground-secondary"
                            }`}
                          >
                            {reminderState}
                          </span>
                        ) : (
                          <span className="text-[10px] text-foreground-secondary">
                            —
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={application.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectApplication(application._id)}
                          className="rounded-lg border border-border px-3 py-2 text-[11px] font-semibold text-foreground-secondary transition-colors hover:border-accent hover:text-accent"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-border md:hidden">
            {applications.map((application) => (
              <ApplicationCard
                key={application._id}
                application={application}
                onSelect={onSelectApplication}
                formatApplicationType={formatApplicationType}
                formatDate={formatDate}
                getLocation={getLocation}
                reminderState={getReminderState(application)}
              />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-[11px] text-foreground-secondary">
            Page {pagination.page} of {pagination.pages} · {pagination.total}{" "}
            applications
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  page: previous.page - 1,
                }))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <button
              type="button"
              disabled={pagination.page >= pagination.pages || loading}
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  page: previous.page + 1,
                }))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
