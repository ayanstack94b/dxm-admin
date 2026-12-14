"use client";

import { CalendarDays, MapPin, Clock } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none";

const labelClass = "block text-sm font-medium text-foreground";

export default function GigForm({ value = {}, onChange, errors = {} }) {
  const venue = value.venue || {};

  const updateField = (field, nextValue) => {
    onChange?.({
      ...value,
      [field]: nextValue,
    });
  };

  const updateVenue = (field, nextValue) => {
    updateField("venue", {
      ...venue,
      [field]: nextValue,
    });
  };

  return (
    <section className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="accent-icon-soft flex size-10 shrink-0 items-center justify-center">
          <CalendarDays size={19} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-foreground">
            Gig Information
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Set the schedule and venue for this gig.
          </p>
        </div>
      </div>

      {/* Schedule */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-accent" />
          <h3 className="text-sm font-semibold text-foreground">
            Event Schedule
          </h3>
        </div>

        <div className="space-y-2">
          <label htmlFor="gig-event-date" className={labelClass}>
            Event Date <span className="text-error">*</span>
          </label>

          <input
            id="gig-event-date"
            type="date"
            value={value.eventDate || ""}
            onChange={(event) => updateField("eventDate", event.target.value)}
            aria-invalid={Boolean(errors.eventDate)}
            className={inputClass}
          />

          {errors.eventDate && (
            <p className="text-xs text-error">{errors.eventDate}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="gig-start-time" className={labelClass}>
              Start Date & Time
            </label>

            <input
              id="gig-start-time"
              type="datetime-local"
              value={value.startDateTime || ""}
              onChange={(event) =>
                updateField("startDateTime", event.target.value)
              }
              className={inputClass}
            />

            {errors.startDateTime && (
              <p className="text-xs text-error">{errors.startDateTime}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="gig-end-time" className={labelClass}>
              End Date & Time
            </label>

            <input
              id="gig-end-time"
              type="datetime-local"
              value={value.endDateTime || ""}
              onChange={(event) =>
                updateField("endDateTime", event.target.value)
              }
              className={inputClass}
            />

            {errors.endDateTime && (
              <p className="text-xs text-error">{errors.endDateTime}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="gig-timezone" className={labelClass}>
            Timezone
          </label>

          <select
            id="gig-timezone"
            value={value.timezone || "Asia/Kolkata"}
            onChange={(event) => updateField("timezone", event.target.value)}
            className={inputClass}
          >
            <option value="Asia/Kolkata">India Standard Time (IST)</option>
            <option value="UTC">UTC</option>
          </select>
        </div>
      </div>

      <div className="border-t border-border" />

      {/* Venue */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-accent" />
          <h3 className="text-sm font-semibold text-foreground">
            Venue Details
          </h3>
        </div>

        <div className="space-y-2">
          <label htmlFor="gig-venue-name" className={labelClass}>
            Venue Name <span className="text-error">*</span>
          </label>

          <input
            id="gig-venue-name"
            type="text"
            value={venue.name || ""}
            onChange={(event) => updateVenue("name", event.target.value)}
            placeholder="e.g. Joy's Music Room"
            aria-invalid={Boolean(errors.venueName)}
            className={inputClass}
          />

          {errors.venueName && (
            <p className="text-xs text-error">{errors.venueName}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="gig-venue-city" className={labelClass}>
            City <span className="text-error">*</span>
          </label>

          <input
            id="gig-venue-city"
            type="text"
            value={venue.city || ""}
            onChange={(event) => updateVenue("city", event.target.value)}
            placeholder="e.g. Kolkata"
            aria-invalid={Boolean(errors.venueCity)}
            className={inputClass}
          />

          {errors.venueCity && (
            <p className="text-xs text-error">{errors.venueCity}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="gig-venue-address" className={labelClass}>
            Full Address
          </label>

          <textarea
            id="gig-venue-address"
            rows={3}
            value={venue.address || ""}
            onChange={(event) => updateVenue("address", event.target.value)}
            placeholder="Enter the venue's full address"
            className={`${inputClass} resize-y`}
          />
        </div>
      </div>

      <div className="border-t border-border" />

      {/* Entry */}
      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={Boolean(value.isFree)}
          onChange={(event) => updateField("isFree", event.target.checked)}
          className="size-4 accent-[var(--accent)]"
        />

        <span>
          <span className="block text-sm font-medium text-foreground">
            Free Entry
          </span>
          <span className="mt-1 block text-xs text-foreground-secondary">
            This gig does not require a paid ticket.
          </span>
        </span>
      </label>
    </section>
  );
}
