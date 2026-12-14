import Link from "next/link";
import { CalendarDays, MapPin, Star, ArrowUpRight } from "lucide-react";

function formatEventDate(date, timezone = "Asia/Kolkata") {
  if (!date) return "Date unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: timezone,
  }).format(new Date(date));
}

export default function UpcomingEvents({ events = [] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-base font-semibold">Upcoming Events</h2>
          <p className="mt-1 text-xs text-foreground-secondary">
            Your next scheduled gigs and tours.
          </p>
        </div>

        <CalendarDays size={19} className="text-foreground-muted" />
      </div>

      {events.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <CalendarDays size={28} className="mx-auto text-foreground-muted" />
          <p className="mt-3 text-sm font-medium">No upcoming events</p>
          <p className="mt-1 text-xs text-foreground-secondary">
            Published future events will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {events.map((event) => {
            const isTour = event.type === "tour";
            const nextStop = isTour ? event.stops?.[0] : null;

            const eventDate = isTour ? nextStop?.date : event.startDateTime;

            const location = isTour ? nextStop?.city : event.venue?.city;

            const eventName = isTour ? nextStop?.eventName : event.venue?.name;

            return (
              <div
                key={event._id}
                className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-elevated">
                  {event.poster?.url && (
                    <img
                      src={event.poster.url}
                      alt={`${event.title} poster`}
                      className="size-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold">{event.title}</h3>

                    {event.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent">
                        <Star size={11} />
                        Featured
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-foreground-secondary">
                    {isTour ? "Tour" : "Gig"}
                    {eventName ? ` · ${eventName}` : ""}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-foreground-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={13} />
                      {formatEventDate(eventDate, event.timezone)}
                    </span>

                    {location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={13} />
                        {location}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/events/${event.slug}`}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-foreground-secondary transition-colors hover:text-accent"
                >
                  View event
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
