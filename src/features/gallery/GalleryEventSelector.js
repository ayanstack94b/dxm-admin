"use client";

import { CalendarDays, MapPin, Images, AlertCircle, Clock } from "lucide-react";

const getTodayInKolkata = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  // Parse date-only values without UTC timezone shifting.
  const match = String(date).match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (!match) return "Date unavailable";

  const [, year, month, day] = match;

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getEventDateInfo = (event) => {
  if (event.type === "gig") {
    return {
      label: formatDate(event.date),
      isPast: event.date ? event.date < getTodayInKolkata() : null,
    };
  }

  const dates = (event.stops || [])
    .map((stop) => stop.date)
    .filter(Boolean)
    .sort();

  if (!dates.length) {
    return {
      label: "Tour dates unavailable",
      isPast: null,
    };
  }

  const firstDate = dates[0];
  const lastDate = dates[dates.length - 1];
  const today = getTodayInKolkata();

  return {
    label:
      firstDate === lastDate
        ? formatDate(firstDate)
        : `${formatDate(firstDate)} – ${formatDate(lastDate)}`,
    isPast: lastDate < today,
  };
};

export default function GalleryEventSelector({
  events = [],
  value = "",
  onChange,
  disabled = false,
}) {
  const selectedEvent = events.find((event) => event._id === value);

  const selectedDateInfo = selectedEvent
    ? getEventDateInfo(selectedEvent)
    : null;

  return (
    <div className="space-y-3">
      <label
        htmlFor="gallery-event"
        className="block text-xs font-semibold text-foreground"
      >
        Select Event
      </label>

      <select
        id="gallery-event"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="">Choose a published event</option>

        {events.map((event) => {
          const remaining = Number(event.remainingPhotoSlots ?? 0);
          const isFull = remaining <= 0;

          const dateInfo = getEventDateInfo(event);

          return (
            <option key={event._id} value={event._id} disabled={isFull}>
              {event.title || "Untitled event"}
              {" · "}
              {dateInfo.label}
              {" · "}
              {remaining} slots left
            </option>
          );
        })}
      </select>

      {selectedEvent && (
        <div className="rounded-lg border border-border bg-background p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {selectedEvent.title || "Untitled event"}
              </p>

              <p className="mt-1 text-xs capitalize text-foreground-secondary">
                {selectedEvent.type || "Event"}
              </p>
            </div>

            {selectedDateInfo?.isPast !== null && (
              <span className="shrink-0 rounded-md border border-border bg-surface px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-foreground-secondary">
                {selectedDateInfo?.isPast ? "Past Event" : "Upcoming"}
              </span>
            )}
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-start gap-2">
              <CalendarDays size={15} className="mt-0.5 shrink-0 text-accent" />

              <div>
                <p className="text-[10px] uppercase tracking-wide text-foreground-muted">
                  Event Date
                </p>
                <p className="text-xs text-foreground-secondary">
                  {selectedDateInfo?.label}
                </p>
              </div>
            </div>

            {selectedEvent.type === "gig" ? (
              <div className="flex items-center gap-2">
                <MapPin size={15} className="shrink-0 text-accent" />
                <span className="text-xs text-foreground-secondary">
                  {[selectedEvent.venue, selectedEvent.city]
                    .filter(Boolean)
                    .join(", ") || "Location unavailable"}
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                {(selectedEvent.stops || []).map((stop, index) => (
                  <div
                    key={`${stop.city}-${stop.date}-${index}`}
                    className="flex items-start gap-2"
                  >
                    <MapPin size={14} className="mt-0.5 shrink-0 text-accent" />
                    <div>
                      <p className="text-xs text-foreground-secondary">
                        {stop.eventName || stop.city || "Tour stop"}
                      </p>
                      <p className="text-[11px] text-foreground-muted">
                        {[stop.city, formatDate(stop.date)]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <Images size={15} className="shrink-0 text-accent" />
              <span className="text-xs text-foreground-secondary">
                {selectedEvent.galleryPhotoCount ?? 0} photographs uploaded
              </span>
            </div>
          </div>

          <div className="mt-4 border-t border-border pt-3">
            <p className="text-xs text-foreground-secondary">
              Remaining photo slots
            </p>

            <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
              {selectedEvent.remainingPhotoSlots ?? 0}
              <span className="ml-1 text-xs font-normal text-foreground-muted">
                / 15
              </span>
            </p>
          </div>

          {Number(selectedEvent.remainingPhotoSlots ?? 0) <= 0 && (
            <div className="mt-3 flex items-center gap-2 text-xs text-error">
              <AlertCircle size={14} />
              This event has reached its photo limit.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
