"use client";

import { FileText } from "lucide-react";

const STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

export default function EventDetailsForm({
  value = {},
  onChange,
  errors = {},
}) {
  const updateField = (field, nextValue) => {
    onChange?.({
      ...value,
      [field]: nextValue,
    });
  };

  return (
    <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="accent-icon-soft flex size-10 shrink-0 items-center justify-center">
          <FileText size={19} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-foreground">
            Event Details
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Add the basic information that will identify your event.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="event-title"
          className="block text-sm font-medium text-foreground"
        >
          Event Title <span className="text-error">*</span>
        </label>

        <input
          id="event-title"
          type="text"
          value={value.title || ""}
          onChange={(event) => updateField("title", event.target.value)}
          placeholder="e.g. Underground Butcher Fest"
          maxLength={120}
          aria-invalid={Boolean(errors.title)}
          className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none"
        />

        {errors.title && <p className="text-xs text-error">{errors.title}</p>}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="event-description"
          className="block text-sm font-medium text-foreground"
        >
          Description
        </label>

        <textarea
          id="event-description"
          value={value.description || ""}
          onChange={(event) => updateField("description", event.target.value)}
          placeholder="Write a description of this event..."
          rows={5}
          className="w-full resize-y rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none"
        />

        <p className="text-right text-xs text-foreground-muted">
          {(value.description || "").length} characters
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="event-status"
          className="block text-sm font-medium text-foreground"
        >
          Publication Status
        </label>

        <select
          id="event-status"
          value={value.status || "draft"}
          onChange={(event) => updateField("status", event.target.value)}
          className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none"
        >
          {STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>

        <p className="text-xs text-foreground-muted">
          Draft events remain unpublished. Published events can appear on the
          public website.
        </p>
      </div>
    </section>
  );
}
