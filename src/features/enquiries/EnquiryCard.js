"use client";

import { ArrowUpRight } from "lucide-react";

const STATUS_STYLES = {
  new: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  read: "border-foreground-muted/20 bg-foreground-muted/10 text-foreground-secondary",
  replied: "border-success/20 bg-success/10 text-success",
  archived: "border-warning/20 bg-warning/10 text-warning",
};

const CATEGORY_LABELS = {
  general: "General",
  event_ticketing: "Event ticketing",
  band_booking: "Band booking",
  partnerships: "Partnerships",
  press_media: "Press & media",
  other: "Other",
};

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function EnquiryCard({
  enquiry,
  selected = false,
  onSelect,
  variant = "mobile",
}) {
  const status = enquiry.status || "new";
  const statusStyle = STATUS_STYLES[status] || STATUS_STYLES.read;

  const category = CATEGORY_LABELS[enquiry.category] || "Other";

  const sender = enquiry.fullName || "Unknown sender";
  const subject = enquiry.subject || "No subject";
  const message = enquiry.message || "";

  const handleSelect = () => {
    onSelect?.(enquiry);
  };

  if (variant === "table") {
    return (
      <tr
        onClick={handleSelect}
        className={`cursor-pointer transition-colors ${
          selected ? "bg-accent-soft" : "hover:bg-surface-elevated/50"
        }`}
      >
        <td className="px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">
              {sender}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-foreground-secondary">
              {enquiry.email}
            </p>
          </div>
        </td>

        <td className="px-4 py-3">
          <p className="truncate text-xs font-medium text-foreground">
            {subject}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-foreground-secondary">
            {message}
          </p>
        </td>

        <td className="px-4 py-3">
          <span className="text-xs text-foreground-secondary">{category}</span>
        </td>

        <td className="px-4 py-3">
          <span className="whitespace-nowrap text-xs text-foreground-secondary">
            {formatDate(enquiry.createdAt)}
          </span>
        </td>

        <td className="px-4 py-3">
          <span
            className={`inline-flex rounded-full border px-2 py-1 text-[10px] font-semibold capitalize ${statusStyle}`}
          >
            {status}
          </span>
        </td>

        <td className="px-4 py-3 text-right">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
            View
            <ArrowUpRight size={13} />
          </span>
        </td>
      </tr>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSelect}
      className={`block w-full p-4 text-left transition-colors ${
        selected ? "bg-accent-soft" : "hover:bg-surface-elevated/50"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-xs font-semibold text-foreground-secondary">
          {getInitials(sender)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {sender}
              </p>
              <p className="mt-0.5 truncate text-xs text-foreground-secondary">
                {enquiry.email}
              </p>
            </div>

            <span className="shrink-0 text-[10px] text-foreground-muted">
              {formatDate(enquiry.createdAt)}
            </span>
          </div>

          <p className="mt-3 truncate text-xs font-semibold text-foreground">
            {subject}
          </p>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-foreground-secondary">
            {message}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] text-foreground-muted">
              {category}
            </span>

            <span
              className={`inline-flex rounded-full border px-2 py-1 text-[10px] font-semibold capitalize ${statusStyle}`}
            >
              {status}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
