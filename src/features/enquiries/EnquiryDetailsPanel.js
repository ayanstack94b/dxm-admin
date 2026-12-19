"use client";
import Swal from "sweetalert2";
import {
  X,
  Mail,
  Phone,
  CalendarDays,
  Tag,
  UserRound,
  MessageSquare,
  Clock3,
  Inbox,
} from "lucide-react";

import EnquiryActions from "./EnquiryActions";

const CATEGORY_LABELS = {
  general: "General",
  event_ticketing: "Event & Ticketing",
  band_booking: "Band Booking",
  partnerships: "Partnerships",
  press_media: "Press & Media",
  other: "Other",
};

const STATUS_STYLES = {
  new: "border-info/30 bg-info/10 text-info",
  read: "border-border-strong bg-surface-elevated text-foreground-secondary",
  replied: "border-success/30 bg-success/10 text-success",
  archived: "border-warning/30 bg-warning/10 text-warning",
};

const STATUS_LABELS = {
  new: "New",
  read: "Read",
  replied: "Replied",
  archived: "Archived",
};

function formatDate(dateValue) {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function DetailItem({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0 text-foreground-muted">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground-muted">
          {label}
        </p>

        <div className="mt-1 break-words text-sm text-foreground">
          {children}
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6 p-5 sm:p-6">
      <div className="animate-pulse space-y-4">
        <div className="h-5 w-32 rounded bg-surface-elevated" />
        <div className="h-7 w-64 max-w-full rounded bg-surface-elevated" />
        <div className="h-4 w-44 rounded bg-surface-elevated" />
        <div className="h-48 rounded-xl bg-surface-elevated" />
        <div className="h-32 rounded-xl bg-surface-elevated" />
      </div>
    </div>
  );
}

export default function EnquiryDetailsPanel({
  enquiry,
  loading,
  error,
  onClose,
  onStatusUpdated,
  onArchive,
}) {
  const status = enquiry?.status || "new";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close enquiry details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-details-title"
        className="relative z-10 flex h-full w-full max-w-3xl flex-col border-l border-border bg-background shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-5 py-4 sm:px-6">
          <div>
            <div className="mb-1.5 flex items-center gap-2">
              <span className="h-px w-4 bg-accent" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                Communication Management
              </p>
            </div>

            <h2
              id="enquiry-details-title"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Enquiry Details
            </h2>

            <p className="mt-0.5 text-xs text-foreground-secondary">
              Review and manage this contact submission.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details panel"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground-secondary transition-colors hover:border-accent/50 hover:bg-surface-elevated hover:text-foreground"
          >
            <X size={17} />
          </button>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {loading ? (
            <LoadingState />
          ) : error ? (
            <div
              role="alert"
              className="m-5 rounded-xl border border-error/30 bg-error/10 p-4 sm:m-6"
            >
              <p className="text-sm font-semibold text-error">
                Unable to load enquiry
              </p>

              <p className="mt-1 text-sm text-foreground-secondary">{error}</p>
            </div>
          ) : enquiry ? (
            <div className="space-y-5 p-5 sm:p-6">
              {/* Enquiry overview */}
              <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                      STATUS_STYLES[status] || STATUS_STYLES.read
                    }`}
                  >
                    {STATUS_LABELS[status] || status}
                  </span>

                  <span className="rounded-md border border-border bg-background px-2 py-1 text-[10px] font-medium text-foreground-secondary">
                    {CATEGORY_LABELS[enquiry.category] ||
                      enquiry.category ||
                      "Uncategorised"}
                  </span>
                </div>

                <h3 className="text-xl font-semibold leading-snug tracking-tight text-foreground">
                  {enquiry.subject || "No subject"}
                </h3>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={13} />
                    {formatDate(enquiry.createdAt)}
                  </span>

                  {enquiry.updatedAt && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={13} />
                      Updated {formatDate(enquiry.updatedAt)}
                    </span>
                  )}
                </div>
              </section>

              {/* Sender information */}
              <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="mb-5 flex items-center gap-2">
                  <UserRound size={16} className="text-accent" />

                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground-secondary">
                    Sender Information
                  </h4>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <DetailItem icon={UserRound} label="Full name">
                    {enquiry.fullName || "Not provided"}
                  </DetailItem>

                  <DetailItem icon={Mail} label="Email address">
                    {enquiry.email ? (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(enquiry.email);

                            await Swal.fire({
                              title: "Email copied!",
                              text: enquiry.email,
                              icon: "success",
                              timer: 1800,
                              showConfirmButton: false,
                              background: "#151515",
                              color: "#f5f5f5",
                            });
                          } catch (error) {
                            console.error("Email copy failed:", error);

                            Swal.fire({
                              title: "Copy failed",
                              text: "Unable to copy the email address.",
                              icon: "error",
                              background: "#151515",
                              color: "#f5f5f5",
                              confirmButtonColor: "#DC143C",
                            });
                          }
                        }}
                        className="cursor-pointer text-left text-accent transition-colors hover:text-accent-hover hover:underline"
                        title="Click to copy email address"
                      >
                        {enquiry.email}
                      </button>
                    ) : (
                      "Not provided"
                    )}
                  </DetailItem>

                  <DetailItem icon={Phone} label="Phone number">
                    {enquiry.phone ? (
                      <a
                        href={`tel:${enquiry.phone}`}
                        className="text-accent transition-colors hover:text-accent-hover hover:underline"
                      >
                        {enquiry.phone}
                      </a>
                    ) : (
                      "Not provided"
                    )}
                  </DetailItem>

                  <DetailItem icon={Tag} label="Category">
                    {CATEGORY_LABELS[enquiry.category] ||
                      enquiry.category ||
                      "Uncategorised"}
                  </DetailItem>
                </div>
              </section>

              {/* Message */}
              <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2">
                  <MessageSquare size={16} className="text-accent" />

                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground-secondary">
                    Original Message
                  </h4>
                </div>

                <div className="min-h-24 whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-4 text-sm leading-7 text-foreground-secondary">
                  {enquiry.message || "No message provided."}
                </div>
              </section>

              {/* Actions */}
              <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Inbox size={16} className="text-accent" />

                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground-secondary">
                    Enquiry Actions
                  </h4>
                </div>

                <EnquiryActions
                  enquiry={enquiry}
                  onStatusUpdated={onStatusUpdated}
                  onArchive={onArchive}
                />
              </section>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
