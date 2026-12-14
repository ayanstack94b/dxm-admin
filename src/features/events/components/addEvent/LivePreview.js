"use client";

import {
  CalendarDays,
  MapPin,
  Music2,
  Route,
  Ticket,
  Image as ImageIcon,
  Clock,
  Users,
  Eye,
} from "lucide-react";
import Image from "next/image";

function PreviewRow({ icon: Icon, label, children }) {
  if (!children) return null;

  return (
    <div className="flex items-start gap-3">
      <Icon size={16} className="mt-0.5 shrink-0 text-accent" />

      <div className="min-w-0">
        <p className="text-xs text-foreground-muted">{label}</p>
        <div className="mt-0.5 text-sm text-foreground">{children}</div>
      </div>
    </div>
  );
}

export default function LivePreview({ value = {} }) {
  const isGig = value.type === "gig";
  const poster = value.poster?.url;
  const venue = value.venue || {};
  const program = value.program || [];
  const bands = value.bands || [];
  const stops = value.stops || [];
  const ticketing = value.ticketing || {};

  const formattedDate = (date) => {
    if (!date) return null;

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const statusLabel = {
    draft: "Draft",
    published: "Published",
    archived: "Archived",
  }[value.status || "draft"];

  return (
    <aside className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <Eye size={17} className="text-accent" />
          <h2 className="text-sm font-semibold text-foreground">
            Live Preview
          </h2>
        </div>

        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-foreground-secondary">
          {isGig ? "Gig" : "Tour"}
        </span>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {/* Poster */}
        <div className="overflow-hidden rounded-lg border border-border bg-background">
          {poster ? (
            <Image
              src={poster}
              alt={value.title || "Event poster"}
              width={800}
              height={1100}
              sizes="(max-width: 640px) 100vw, 400px"
              className="max-h-[360px] w-full object-contain"
            />
          ) : (
            <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 text-foreground-muted">
              <ImageIcon size={32} />
              <p className="text-xs">Event poster preview</p>
            </div>
          )}
        </div>

        {/* Event title */}
        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
            {statusLabel}
          </span>

          <h3 className="break-words text-xl font-bold text-foreground">
            {value.title?.trim() || "Your Event Title"}
          </h3>

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground-secondary">
            {value.description?.trim() ||
              "Your event description will appear here."}
          </p>
        </div>

        <div className="border-t border-border" />

        {/* Gig details */}
        {isGig && (
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Event Details
            </h4>

            <PreviewRow icon={CalendarDays} label="Event Date">
              {formattedDate(value.eventDate)}
            </PreviewRow>

            <PreviewRow icon={MapPin} label="Venue">
              {venue.name}
            </PreviewRow>

            <PreviewRow icon={MapPin} label="Location">
              {[venue.city, venue.address].filter(Boolean).join(", ")}
            </PreviewRow>

            <PreviewRow icon={Clock} label="Start Time">
              {value.startDateTime
                ? new Date(value.startDateTime).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })
                : null}
            </PreviewRow>

            <PreviewRow icon={Ticket} label="Entry">
              {value.isFree ? "Free Entry" : "Paid / Ticketed"}
            </PreviewRow>
          </div>
        )}

        {/* Tour details */}
        {!isGig && (
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Tour Details
            </h4>

            <PreviewRow icon={Users} label="Participating Bands">
              {bands.length > 0
                ? `${bands.length} band${bands.length === 1 ? "" : "s"}`
                : null}
            </PreviewRow>

            <PreviewRow icon={Route} label="Tour Stops">
              {stops.length > 0
                ? `${stops.length} stop${stops.length === 1 ? "" : "s"}`
                : null}
            </PreviewRow>

            {stops.length > 0 && (
              <div className="space-y-3 border-l border-border pl-4">
                {stops.map((stop, index) => (
                  <div key={index} className="relative space-y-1">
                    <span className="absolute -left-[21px] top-1 size-2 rounded-full bg-accent" />

                    <p className="text-sm font-medium text-foreground">
                      {stop.city || `Tour Stop ${index + 1}`}
                    </p>

                    {stop.eventName && (
                      <p className="text-xs text-foreground-secondary">
                        {stop.eventName}
                      </p>
                    )}

                    {stop.date && (
                      <p className="text-xs text-foreground-muted">
                        {formattedDate(stop.date)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {bands.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-foreground-muted">
                  LINEUP
                </p>

                {bands.map((band, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Music2 size={14} className="text-accent" />
                    <span className="text-sm text-foreground">
                      {band.bandName || "Unnamed band"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Gig programme */}
        {isGig && program.length > 0 && (
          <>
            <div className="border-t border-border" />

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                Event Programme
              </h4>

              {program.map((entry, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent-soft text-xs font-semibold text-accent">
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {entry.name || "Untitled entry"}
                    </p>

                    <p className="mt-0.5 text-xs capitalize text-foreground-muted">
                      {entry.type}
                      {entry.startTime ? ` · ${entry.startTime}` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Ticketing */}
        {ticketing.platform && (
          <>
            <div className="border-t border-border" />

            <PreviewRow icon={Ticket} label="Ticketing Platform">
              {ticketing.platform === "none"
                ? "Not specified"
                : ticketing.customPlatformName || ticketing.platform}
            </PreviewRow>
          </>
        )}

        <div className="border-t border-border" />

        <p className="text-center text-xs text-foreground-muted">
          Preview updates as you edit the event details.
        </p>
      </div>
    </aside>
  );
}
