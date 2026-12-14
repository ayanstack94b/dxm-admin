"use client";

import { Ticket, ExternalLink } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none";

export default function TicketingForm({ value = {}, onChange, error }) {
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
          <Ticket size={19} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-foreground">
            Ticketing Information
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Add the platform and booking link for this event.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="ticketing-platform"
          className="block text-sm font-medium text-foreground"
        >
          Ticketing Platform
        </label>

        <input
          id="ticketing-platform"
          type="text"
          value={value.platform || ""}
          onChange={(event) => updateField("platform", event.target.value)}
          placeholder="e.g. SkillBox, BookMyShow"
          className={inputClass}
        />

        <p className="text-xs text-foreground-muted">
          Enter the ticketing provider used for this event.
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="ticketing-custom-platform"
          className="block text-sm font-medium text-foreground"
        >
          Custom Platform Name
          <span className="ml-2 text-xs font-normal text-foreground-muted">
            Optional
          </span>
        </label>

        <input
          id="ticketing-custom-platform"
          type="text"
          value={value.customPlatformName || ""}
          onChange={(event) =>
            updateField("customPlatformName", event.target.value)
          }
          placeholder="Enter a custom platform name"
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="ticketing-url"
          className="flex items-center gap-2 text-sm font-medium text-foreground"
        >
          <ExternalLink size={15} />
          Ticket Booking URL
        </label>

        <input
          id="ticketing-url"
          type="url"
          value={value.url || ""}
          onChange={(event) => updateField("url", event.target.value)}
          placeholder="https://..."
          className={inputClass}
        />

        {error && <p className="text-xs text-error">{error}</p>}
      </div>
    </section>
  );
}
