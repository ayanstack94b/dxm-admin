"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Music2,
  Ticket,
  Users,
  ExternalLink,
  Image as ImageIcon,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "../../../../lib/api.js";

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not specified";

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const StatusBadge = ({ status }) => {
  const styles = {
    published: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    draft: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    archived: "border-border bg-surface-elevated text-foreground-secondary",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || styles.draft
      }`}
    >
      {status || "Unknown"}
    </span>
  );
};

const Section = ({ title, icon: Icon, children }) => (
  <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
    <div className="mb-5 flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
        <Icon size={18} />
      </div>

      <h2 className="text-base font-semibold text-foreground">{title}</h2>
    </div>

    {children}
  </section>
);

const DetailItem = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-xs text-foreground-muted">{label}</p>
    <p className="mt-1 break-words text-sm text-foreground">
      {value || "Not specified"}
    </p>
  </div>
);

const TicketingDetails = ({ ticketing }) => {
  if (!ticketing?.platform && !ticketing?.url) {
    return (
      <p className="text-sm text-foreground-secondary">
        No ticketing information available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <DetailItem
        label="Platform"
        value={
          ticketing.platform === "Other"
            ? ticketing.customPlatformName || "Other"
            : ticketing.platform
        }
      />

      {ticketing.url && (
        <a
          href={ticketing.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
        >
          Open booking page
          <ExternalLink size={14} />
        </a>
      )}
    </div>
  );
};

export default function EventDetails({ id }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(`/events/admin/${id}`);

        if (active) {
          setEvent(response.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.status === 404
              ? "Event not found."
              : err.message || "Unable to load event details.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <LoaderCircle className="animate-spin text-accent" size={30} />
        <p className="text-sm text-foreground-secondary">
          Loading event details...
        </p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="space-y-6">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm text-foreground-secondary transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Events
        </Link>

        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
          <AlertCircle className="mb-3 text-red-400" size={24} />
          <h2 className="font-semibold text-foreground">
            Unable to load event
          </h2>
          <p className="mt-2 text-sm text-foreground-secondary">
            {error || "The requested event could not be found."}
          </p>
        </div>
      </div>
    );
  }

  const isGig = event.type === "gig";

  const program = event.program?.length
    ? event.program
    : (event.lineup || []).map((band) => ({
        type: "band",
        name: band.bandName,
        linkUrl: band.linkUrl,
      }));

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm text-foreground-secondary transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to Events
          </Link>

          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-accent-border bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent">
                {event.type}
              </span>
              <StatusBadge status={event.status} />
              {event.isFeatured && (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
                  Featured
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
              {event.title}
            </h1>

            <p className="mt-2 text-sm text-foreground-secondary">
              Event ID: {event._id}
            </p>
          </div>
        </div>

        <Link
          href="/events"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-elevated"
        >
          <ArrowLeft size={16} />
          Events Dashboard
        </Link>
      </div>

      {/* Main content */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.75fr)]">
        <div className="min-w-0 space-y-6">
          <Section title="Event Overview" icon={CalendarDays}>
            {event.description ? (
              <p className="whitespace-pre-wrap text-sm leading-7 text-foreground-secondary">
                {event.description}
              </p>
            ) : (
              <p className="text-sm text-foreground-muted">
                No event description provided.
              </p>
            )}

            <div className="mt-6 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
              <DetailItem label="Event Type" value={isGig ? "Gig" : "Tour"} />
              <DetailItem label="Status" value={event.status} />
              <DetailItem
                label="Created"
                value={
                  event.createdAt
                    ? formatDateTime(event.createdAt)
                    : "Not available"
                }
              />
              <DetailItem
                label="Last Updated"
                value={
                  event.updatedAt
                    ? formatDateTime(event.updatedAt)
                    : "Not available"
                }
              />
            </div>
          </Section>

          {/* Gig details */}
          {isGig && (
            <>
              <Section title="Schedule & Venue" icon={MapPin}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <DetailItem
                    label="Event Date"
                    value={formatDate(event.eventDate)}
                  />
                  <DetailItem label="Timezone" value={event.timezone} />
                  <DetailItem
                    label="Start"
                    value={formatDateTime(event.startDateTime)}
                  />
                  <DetailItem
                    label="End"
                    value={formatDateTime(event.endDateTime)}
                  />
                  <DetailItem label="Venue" value={event.venue?.name} />
                  <DetailItem label="City" value={event.venue?.city} />
                  <div className="sm:col-span-2">
                    <DetailItem label="Address" value={event.venue?.address} />
                  </div>
                </div>

                <div className="mt-5 border-t border-border pt-5">
                  <DetailItem
                    label="Entry"
                    value={event.isFree ? "Free Entry" : "Paid Entry"}
                  />
                </div>
              </Section>

              <Section title="Programme & Lineup" icon={Music2}>
                {program.length === 0 ? (
                  <p className="text-sm text-foreground-secondary">
                    No programme entries available.
                  </p>
                ) : (
                  <div className="divide-y divide-border">
                    {program.map((item, index) => (
                      <div
                        key={`${item.name}-${index}`}
                        className="py-4 first:pt-0 last:pb-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-xs capitalize text-accent">
                              {item.type || "band"}
                            </span>
                            <h3 className="mt-1 font-medium text-foreground">
                              {item.name || "Unnamed entry"}
                            </h3>
                          </div>

                          {(item.startTime || item.endTime) && (
                            <span className="inline-flex items-center gap-1 text-xs text-foreground-secondary">
                              <Clock size={13} />
                              {item.startTime || "—"} – {item.endTime || "—"}
                            </span>
                          )}
                        </div>

                        {item.description && (
                          <p className="mt-2 text-sm text-foreground-secondary">
                            {item.description}
                          </p>
                        )}

                        {item.linkUrl && (
                          <a
                            href={item.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs text-accent hover:underline"
                          >
                            Visit link
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Section>
            </>
          )}

          {/* Tour details */}
          {!isGig && (
            <>
              <Section title="Tour Bands" icon={Users}>
                {!event.bands?.length ? (
                  <p className="text-sm text-foreground-secondary">
                    No bands available.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {event.bands.map((band, index) => (
                      <div
                        key={`${band.bandName}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
                      >
                        <p className="text-sm font-medium text-foreground">
                          {band.bandName}
                        </p>

                        {band.linkUrl && (
                          <a
                            href={band.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                          >
                            Visit link
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Section>

              <Section title="Tour Stops" icon={MapPin}>
                {!event.stops?.length ? (
                  <p className="text-sm text-foreground-secondary">
                    No tour stops available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {event.stops.map((stop, index) => (
                      <div
                        key={`${stop.city}-${index}`}
                        className="relative border-l border-border pl-5"
                      >
                        <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-accent" />

                        <p className="text-xs font-medium text-accent">
                          Stop {index + 1}
                        </p>

                        <h3 className="mt-1 font-semibold text-foreground">
                          {stop.city}
                        </h3>

                        <p className="mt-1 text-sm text-foreground-secondary">
                          {stop.eventName || "Event name not specified"}
                        </p>

                        <p className="mt-2 text-xs text-foreground-muted">
                          {formatDate(stop.date)}
                        </p>

                        {stop.ticketing?.url && (
                          <a
                            href={stop.ticketing.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs text-accent hover:underline"
                          >
                            Booking page
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Section>
            </>
          )}

          {/* Shared ticketing */}
          <Section title="Ticketing Information" icon={Ticket}>
            <TicketingDetails ticketing={event.ticketing} />
          </Section>
        </div>

        {/* Poster and summary */}
        <aside className="min-w-0 space-y-6 lg:sticky lg:top-6">
          <Section title="Event Poster" icon={ImageIcon}>
            {event.poster?.url ? (
              <div className="overflow-hidden rounded-lg border border-border bg-background">
                <img
                  src={event.poster.url}
                  alt={event.title}
                  className="max-h-[550px] w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex min-h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background text-foreground-muted">
                <ImageIcon size={32} />
                <p className="mt-3 text-sm">No poster uploaded</p>
              </div>
            )}
          </Section>

          <Section title="Quick Summary" icon={CalendarDays}>
            <div className="space-y-5">
              <DetailItem
                label="Event Type"
                value={event.type?.toUpperCase()}
              />

              <DetailItem
                label={isGig ? "Event Date" : "Tour Stops"}
                value={
                  isGig
                    ? formatDate(event.eventDate)
                    : `${event.stops?.length || 0} stops`
                }
              />

              <DetailItem
                label={isGig ? "Location" : "Bands"}
                value={
                  isGig
                    ? [event.venue?.city, event.venue?.name]
                        .filter(Boolean)
                        .join(" · ") || "Not specified"
                    : `${event.bands?.length || 0} bands`
                }
              />

              <DetailItem
                label="Entry"
                value={isGig ? (event.isFree ? "Free" : "Paid") : "Tour"}
              />

              <div className="border-t border-border pt-4">
                <StatusBadge status={event.status} />
              </div>
            </div>
          </Section>
        </aside>
      </div>
    </div>
  );
}
