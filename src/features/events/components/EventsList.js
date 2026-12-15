"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import {
  CalendarDays,
  CalendarPlus,
  Search,
  RefreshCw,
  ArrowUpRight,
  MapPin,
  Music2,
  Route,
  AlertCircle,
  SlidersHorizontal,
  Trash2,
  SquarePen,
  Eye,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const statusOptions = ["all", "draft", "published", "archived"];
const typeOptions = ["all", "gig", "tour"];

function formatDate(date) {
  if (!date) return "Date not set";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return "Date not set";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getEventDate(event) {
  if (event.type === "gig") {
    return formatDate(event.eventDate);
  }

  if (event.stops?.length) {
    const dates = event.stops
      .map((stop) => stop.date)
      .filter(Boolean)
      .sort();

    if (dates.length) {
      return `${formatDate(dates[0])} – ${formatDate(dates[dates.length - 1])}`;
    }

    return `${event.stops.length} tour stops`;
  }

  return "Dates not set";
}

function getEventLocation(event) {
  if (event.type === "gig") {
    return event.venue?.city || "Location not set";
  }

  if (event.stops?.length) {
    const cities = [
      ...new Set(event.stops.map((stop) => stop.city).filter(Boolean)),
    ];

    if (cities.length) {
      return (
        cities.slice(0, 2).join(", ") +
        (cities.length > 2 ? ` +${cities.length - 2}` : "")
      );
    }
  }

  return "Locations not set";
}

function StatusBadge({ status }) {
  const labels = {
    draft: "Draft",
    published: "Published",
    archived: "Archived",
  };

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-2.5 py-1 text-[10px] font-semibold capitalize text-foreground-secondary sm:text-xs">
      <span
        className={`size-1.5 rounded-full ${
          status === "published"
            ? "bg-emerald-500"
            : status === "archived"
              ? "bg-foreground-muted"
              : "bg-amber-500"
        }`}
      />
      {labels[status] || status || "Unknown"}
    </span>
  );
}

function EventTypeBadge({ type }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize text-foreground-secondary">
      {type === "tour" ? <Route size={14} /> : <Music2 size={14} />}
      {type || "Unknown"}
    </span>
  );
}

function EventCard({ event, onDelete }) {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-accent-border hover:bg-surface-elevated sm:rounded-2xl">
      <div className="flex min-w-0 flex-1 gap-3 p-4 sm:gap-4 sm:p-5">
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-elevated sm:size-16">
          {event.poster?.url ? (
            <img
              src={event.poster.url}
              alt={event.title || "Event poster"}
              className="size-full object-cover"
            />
          ) : (
            <CalendarDays size={22} className="text-foreground-muted" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <EventTypeBadge type={event.type} />
            <StatusBadge status={event.status} />
          </div>

          <h3 className="mt-2 break-words text-sm font-semibold text-foreground sm:text-base">
            {event.title || "Untitled event"}
          </h3>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-foreground-muted">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={13} />
              {getEventDate(event)}
            </span>

            <span className="flex items-center gap-1.5">
              <MapPin size={13} />
              {getEventLocation(event)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
        <span className="text-[10px] text-foreground-muted sm:text-xs">
          {event.type === "tour"
            ? `${event.stops?.length || 0} stops`
            : `${event.program?.length || 0} programme entries`}
        </span>

        <div className="flex items-center gap-4">
          <Link
            href={`/events/${event._id}/edit`}
            className="inline-flex items-center  gap-1.5 text-xs font-semibold text-accent transition-colors hover:opacity-80"
          >
            Edit
            <SquarePen size={14} />
          </Link>

          <Link
            href={`/events/${event._id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:opacity-80"
          >
            View
            <Eye size={14} />
          </Link>

          <button
            type="button"
            onClick={() => onDelete(event)}
            aria-label={`Delete ${event.title || "event"}`}
            title="Delete event"
            className="inline-flex items-center text-red-500 transition-colors hover:text-red-400"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[10px] font-medium uppercase tracking-wider text-foreground-muted">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-xs text-foreground outline-none transition-colors focus:border-accent sm:text-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest("/events/admin");
      setEvents(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      setError(err.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete band handler
  const handleDeleteEvent = async (event) => {
    const result = await Swal.fire({
      title: "Delete event?",
      text: `Are you sure you want to delete "${event.title}"? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      background: "#151515",
      color: "#ffffff",
      confirmButtonColor: "#C2184B",
      cancelButtonColor: "#4B5563",
    });

    if (!result.isConfirmed) return;

    try {
      await apiRequest(`/events/admin/${event._id}`, {
        method: "DELETE",
      });

      await Swal.fire({
        title: "Event Deleted!",
        text: "The event has been deleted successfully.",
        icon: "success",
        background: "#151515",
        color: "#ffffff",
        confirmButtonColor: "#C2184B",
      });

      await fetchEvents();
    } catch (err) {
      await Swal.fire({
        title: "Unable to Delete Event",
        text: err.message || "Something went wrong. Please try again.",
        icon: "error",
        background: "#151515",
        color: "#ffffff",
        confirmButtonColor: "#C2184B",
      });
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadEvents = async () => {
      try {
        const response = await apiRequest("/events/admin");

        if (isMounted) {
          setEvents(Array.isArray(response?.data) ? response.data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load events.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch = (event.title || "")
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesType = selectedType === "all" || event.type === selectedType;

      const matchesStatus =
        selectedStatus === "all" || event.status === selectedStatus;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [events, search, selectedType, selectedStatus]);

  const stats = useMemo(
    () => ({
      total: events.length,
      published: events.filter((event) => event.status === "published").length,
      drafts: events.filter((event) => event.status === "draft").length,
      archived: events.filter((event) => event.status === "archived").length,
    }),
    [events],
  );

  return (
    <main className="mx-auto min-h-screen w-full min-w-0 max-w-screen-2xl space-y-6 sm:space-y-8">
      {/* Header */}
      <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            <span className="h-px w-5 bg-accent" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent sm:text-xs">
              Event Operations
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            All Events
          </h1>

          <p className="text-sm leading-6 text-foreground-secondary">
            View and manage all DXM India events.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchEvents}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground-secondary transition-colors hover:border-accent-border hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <Link
            href="/events/new"
            className="accent-button inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold"
          >
            <CalendarPlus size={15} />
            Create Event
          </Link>
        </div>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Total Events", value: stats.total },
          { label: "Published", value: stats.published },
          { label: "Drafts", value: stats.drafts },
          { label: "Archived", value: stats.archived },
        ].map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-xl border border-border bg-surface p-4 sm:p-5"
          >
            <p className="truncate text-xs text-foreground-secondary">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Filters */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-accent" />
          <h2 className="text-sm font-semibold text-foreground">
            Event directory
          </h2>
          <span className="text-xs text-foreground-muted">
            ({loading ? "..." : filteredEvents.length})
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-[minmax(0,1fr)_180px_180px]">
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[10px] font-medium uppercase tracking-wider text-foreground-muted">
              Search events
            </span>

            <div className="flex h-10 min-w-0 items-center gap-2 rounded-lg border border-border bg-background px-3 focus-within:border-accent">
              <Search size={15} className="shrink-0 text-foreground-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by event title..."
                className="w-full min-w-0 bg-transparent text-xs text-foreground outline-none placeholder:text-foreground-muted sm:text-sm"
              />
            </div>
          </label>

          <FilterSelect
            label="Event type"
            value={selectedType}
            onChange={setSelectedType}
            options={typeOptions.map((value) => ({
              value,
              label: value === "all" ? "All types" : value.toUpperCase(),
            }))}
          />

          <FilterSelect
            label="Publication status"
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={statusOptions.map((value) => ({
              value,
              label:
                value === "all"
                  ? "All statuses"
                  : value.charAt(0).toUpperCase() + value.slice(1),
            }))}
          />
        </div>
      </section>

      {/* Event Results */}
      <section className="min-w-0 space-y-4">
        {loading ? (
          <div className="grid gap-3 xl:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-xl border border-border bg-surface"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-5 py-12 text-center">
            <AlertCircle size={28} className="text-foreground-muted" />
            <h3 className="mt-4 text-sm font-semibold text-foreground">
              Unable to load events
            </h3>
            <p className="mt-2 max-w-md text-xs leading-5 text-foreground-secondary">
              {error}
            </p>
            <button
              type="button"
              onClick={fetchEvents}
              className="mt-5 rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground hover:border-accent-border"
            >
              Try again
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-5 py-14 text-center">
            <CalendarDays size={30} className="text-foreground-muted" />

            <h3 className="mt-4 text-sm font-semibold text-foreground">
              {events.length === 0 ? "No events yet" : "No matching events"}
            </h3>

            <p className="mt-2 max-w-md text-xs leading-5 text-foreground-secondary">
              {events.length === 0
                ? "Your event directory is empty. Create your first DXM India event to get started."
                : "Try changing your search or filters to find the event you're looking for."}
            </p>

            {events.length === 0 && (
              <Link
                href="/events/new"
                className="accent-button mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
              >
                <CalendarPlus size={14} />
                Create Event
              </Link>
            )}

            {events.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedType("all");
                  setSelectedStatus("all");
                }}
                className="mt-5 text-xs font-semibold text-accent hover:opacity-80"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-2 xl:gap-4">
            {filteredEvents.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onDelete={handleDeleteEvent}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
