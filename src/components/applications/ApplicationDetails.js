"use client";

import { useState } from "react";
import {AlertCircle,Check,CheckCircle2,Clock3,Copy,ExternalLink,FileText,Globe,Instagram,Mail,MapPin,Music2,RefreshCw,X} from "lucide-react";
import { apiRequest } from "@/lib/api";

const API_ENDPOINT = "/band-applications/admin";

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "replied", label: "Replied" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_STYLES = {
  new: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  reviewing: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  replied: "border-purple-500/20 bg-purple-500/10 text-purple-400",
  accepted: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  rejected: "border-red-500/20 bg-red-500/10 text-red-400",
};

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

function formatApplicationType(type) {
  return type === "touring_booking" ? "Touring Inquiry" : "Record Label";
}

function formatStatus(status) {
  if (!status) return "Unknown";

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getLocation(application) {
  return (
    [application.city, application.country].filter(Boolean).join(", ") || "—"
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
        STATUS_STYLES[status] ||
        "border-border bg-surface-elevated text-foreground-secondary"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function Section({ title, description, icon: Icon, children }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        {Icon && (
          <div className="rounded-lg border border-border bg-surface-elevated p-2 text-accent">
            <Icon size={16} />
          </div>
        )}

        <div className="min-w-0">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
            {title}
          </h3>

          {description && (
            <p className="mt-1 text-[11px] leading-relaxed text-foreground-secondary">
              {description}
            </p>
          )}
        </div>
      </div>

      {children}
    </section>
  );
}

function CopyField({ label, value, onCopy, copiedValue }) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  ) {
    return null;
  }

  const displayValue = Array.isArray(value) ? value.join(", ") : String(value);

  const copied = copiedValue === displayValue;

  return (
    <button
      type="button"
      onClick={() => onCopy(displayValue)}
      title={`Copy ${label}`}
      className="group min-w-0 rounded-lg border border-transparent p-2.5 text-left transition-colors hover:border-border hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-medium uppercase tracking-wider text-foreground-secondary">
          {label}
        </span>

        <span className="text-foreground-secondary opacity-0 transition-opacity group-hover:opacity-100">
          {copied ? (
            <Check size={13} className="text-emerald-400" />
          ) : (
            <Copy size={12} />
          )}
        </span>
      </span>

      <span className="mt-1.5 block whitespace-pre-wrap break-words text-xs leading-relaxed text-foreground">
        {displayValue}
      </span>
    </button>
  );
}

function MaterialLink({ label, url, onCopy, copiedValue }) {
  if (!url) return null;

  const copied = copiedValue === url;

  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background p-3 transition-colors hover:border-accent/40">
      <div className="shrink-0 rounded-md bg-surface-elevated p-2 text-accent">
        <ExternalLink size={14} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-foreground">{label}</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block truncate text-[10px] text-foreground-secondary transition-colors hover:text-accent"
          title={url}
        >
          {url}
        </a>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onCopy(url)}
          aria-label={`Copy ${label} URL`}
          title="Copy URL"
          className="rounded-md p-2 text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-accent"
        >
          {copied ? (
            <Check size={14} className="text-emerald-400" />
          ) : (
            <Copy size={14} />
          )}
        </button>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${label}`}
          title="Open link"
          className="rounded-md p-2 text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-accent"
        >
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}

function MaterialGroup({ title, links, onCopy, copiedValue }) {
  if (!links?.length) return null;

  return (
    <div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-foreground-secondary">
        {title}
      </p>

      <div className="space-y-2">
        {links.map((link, index) => (
          <MaterialLink
            key={`${link.url}-${index}`}
            label={link.label || `${title} ${index + 1}`}
            url={link.url}
            onCopy={onCopy}
            copiedValue={copiedValue}
          />
        ))}
      </div>
    </div>
  );
}

export default function ApplicationDetails({
  application,
  loading,
  error,
  onClose,
  onStatusUpdated,
}) {
  const [nextStatus, setNextStatus] = useState(application?.status || "new");

  const [rejectionReason, setRejectionReason] = useState(
    application?.rejectionReason || "",
  );

  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");
  const [copiedValue, setCopiedValue] = useState("");
  const [copyToast, setCopyToast] = useState(false);

  const handleCopy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);

      setCopiedValue(value);
      setCopyToast(true);

      window.setTimeout(() => {
        setCopiedValue((current) => (current === value ? "" : current));
        setCopyToast(false);
      }, 1600);
    } catch {
      setUpdateError(
        "Unable to copy. Check your browser clipboard permissions.",
      );
    }
  };

  const handleStatusUpdate = async () => {
    if (!application?._id || !nextStatus || updating) return;

    if (nextStatus === "rejected" && !rejectionReason.trim()) {
      setUpdateError("A rejection reason is required.");
      return;
    }

    try {
      setUpdating(true);
      setUpdateError("");
      setUpdateSuccess("");

      const body = { status: nextStatus };

      if (nextStatus === "rejected") {
        body.rejectionReason = rejectionReason.trim();
      }

      const response = await apiRequest(
        `${API_ENDPOINT}/${application._id}/status`,
        {
          method: "PATCH",
          body,
        },
      );

      if (!response?.success || !response?.data) {
        throw new Error("The application status could not be updated.");
      }

      setUpdateSuccess("Application status updated.");
      onStatusUpdated(response.data);
    } catch (err) {
      setUpdateError(err.message || "Failed to update application status.");
    } finally {
      setUpdating(false);
    }
  };

  const location = application ? getLocation(application) : "";

  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-black/75 backdrop-blur-sm">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close application details"
        className="absolute inset-0 cursor-default"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Application details"
        className="relative z-10 flex h-full w-full max-w-3xl flex-col border-l border-border bg-background shadow-2xl"
      >
        {/* Header */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-px w-5 bg-accent" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                Band Management
              </p>
            </div>

            <h2 className="mt-2 truncate text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {application?.bandName || "Application details"}
            </h2>

            <p className="mt-1 text-[11px] text-foreground-secondary">
              Application review workspace
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-lg border border-border bg-background p-2.5 text-foreground-secondary transition-colors hover:border-accent/50 hover:text-foreground"
          >
            <X size={17} />
          </button>
        </header>

        {copyToast && (
          <div className="absolute right-5 top-20 z-50 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-surface px-4 py-3 text-xs font-semibold text-emerald-400 shadow-xl animate-in fade-in slide-in-from-top-2">
            <CheckCircle2 size={15} />
            Copied to clipboard!
          </div>
        )}

        {/* Loading and error states */}
        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <RefreshCw size={22} className="animate-spin text-accent" />
          </div>
        ) : error ? (
          <div className="m-5 rounded-xl border border-error/30 bg-error/10 p-4 text-sm text-error">
            {error}
          </div>
        ) : application ? (
          <>
            {/* Scrollable content */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {/* Application identity */}
              <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={application.status} />

                  <span className="rounded-full border border-border bg-background px-2.5 py-1 text-[10px] font-medium text-foreground-secondary">
                    {formatApplicationType(application.applicationType)}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-bold tracking-tight text-foreground">
                  {application.bandName || "Unnamed band"}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} />
                    {location}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 size={13} />
                    Submitted {formatDate(application.createdAt)}
                  </span>
                </div>
              </div>

              {/* Band information */}
              <Section
                title="Band information"
                description="Identity and background provided by the band."
                icon={Music2}
              >
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  <CopyField
                    label="Band name"
                    value={application.bandName}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Location"
                    value={location}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Genres"
                    value={application.genres}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Submitted"
                    value={formatDate(application.createdAt)}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />
                </div>

                {application.introduction && (
                  <div className="mt-3 border-t border-border pt-3">
                    <CopyField
                      label="Band introduction"
                      value={application.introduction}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />
                  </div>
                )}
              </Section>

              {/* Contact information */}
              <Section
                title="Contact information"
                description="Click any value to copy it."
                icon={Mail}
              >
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  <CopyField
                    label="Contact person"
                    value={application.contactPerson}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Official email"
                    value={application.officialEmail}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Instagram"
                    value={application.instagramUrl}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />
                </div>
              </Section>

              {/* Application materials */}
              <Section
                title="Application materials"
                description="Open the submitted resources or copy their URLs."
                icon={FileText}
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <MaterialLink
                      label="Electronic Press Kit (EPK)"
                      url={application.epkLink}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />

                    <MaterialLink
                      label="Band logo"
                      url={application.logoLink}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />

                    <MaterialLink
                      label="Live video"
                      url={application.liveVideoLink}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />
                  </div>

                  <MaterialGroup
                    title="Music links"
                    links={application.musicLinks}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <MaterialGroup
                    title="Album links"
                    links={application.albumLinks}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <MaterialGroup
                    title="Other social links"
                    links={application.socialLinks}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  {!application.epkLink &&
                    !application.logoLink &&
                    !application.liveVideoLink &&
                    !application.musicLinks?.length &&
                    !application.albumLinks?.length &&
                    !application.socialLinks?.length && (
                      <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-foreground-secondary">
                        No application materials provided.
                      </p>
                    )}
                </div>
              </Section>

              {/* Application-specific information */}
              {application.applicationType === "touring_booking" ? (
                <Section
                  title="Touring information"
                  description="Booking and touring background."
                  icon={Globe}
                >
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    <CopyField
                      label="Touring experience"
                      value={application.touringExperience}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />

                    <CopyField
                      label="Preferred regions"
                      value={application.preferredRegions}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />
                  </div>
                </Section>
              ) : (
                <Section
                  title="Record label information"
                  description="Release history and partnership interests."
                  icon={Music2}
                >
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    <CopyField
                      label="Release status"
                      value={application.releaseStatus}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />

                    <CopyField
                      label="Discography"
                      value={application.discography}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />

                    <CopyField
                      label="Upcoming releases"
                      value={application.upcomingReleases}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />

                    <CopyField
                      label="Partnership goals"
                      value={application.partnershipGoals}
                      onCopy={handleCopy}
                      copiedValue={copiedValue}
                    />
                  </div>
                </Section>
              )}

              {/* Additional information */}
              <Section
                title="Additional information"
                description="Other requirements and internal review history."
                icon={FileText}
              >
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  <CopyField
                    label="Additional requirements"
                    value={application.additionalRequirements}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Reviewed by"
                    value={application.reviewedBy?.name}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Reviewed on"
                    value={formatDate(application.reviewedAt)}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Replied by"
                    value={application.repliedBy?.name}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Replied on"
                    value={formatDate(application.repliedAt)}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />

                  <CopyField
                    label="Rejection reason"
                    value={application.rejectionReason}
                    onCopy={handleCopy}
                    copiedValue={copiedValue}
                  />
                </div>
              </Section>
            </div>

            {/* Sticky review controls */}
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
                      setUpdateError("");
                      setUpdateSuccess("");
                    }}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-accent"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={updating || nextStatus === application.status}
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
                Marking an application as Replied means an admin has manually
                sent an email response. Accepting an application does not
                confirm a booking or record deal.
              </p>
            </footer>
          </>
        ) : null}
      </aside>
    </div>
  );
}
