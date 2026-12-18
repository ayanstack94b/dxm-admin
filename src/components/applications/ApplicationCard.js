"use client";

const STATUS_STYLES = {
  new: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  reviewing: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  replied: "border-purple-500/20 bg-purple-500/10 text-purple-400",
  accepted: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  rejected: "border-red-500/20 bg-red-500/10 text-red-400",
};

function formatStatus(status) {
  if (!status) return "Unknown";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function ApplicationCard({
  application,
  onSelect,
  formatApplicationType,
  formatDate,
  getLocation,
  reminderState,
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(application._id)}
      className="block w-full p-4 text-left transition-colors hover:bg-surface-elevated/50"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {application.bandName || "Unnamed band"}
          </p>

          <p className="mt-1 truncate text-[11px] text-foreground-secondary">
            {application.officialEmail || "No email provided"}
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
            STATUS_STYLES[application.status] ||
            "border-border bg-surface-elevated text-foreground-secondary"
          }`}
        >
          {formatStatus(application.status)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-foreground-secondary">
        <span>{formatApplicationType(application.applicationType)}</span>
        <span>{getLocation(application)}</span>
        <span>{formatDate(application.createdAt)}</span>

        {reminderState === "Overdue" && (
          <span className="font-semibold text-error">Overdue</span>
        )}
      </div>
    </button>
  );
}
