"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";

export default function GalleryFilters({
  search = "",
  year = "",
  event = "",
  sort = "latest",
  photoType = "all",
  years = [],
  events = [],
  onSearchChange,
  onYearChange,
  onEventChange,
  onSortChange,
  onPhotoTypeChange,
  onClear,
}) {
const hasActiveFilters = Boolean(
  search || year || event || photoType !== "all" || sort !== "latest",
);

  const selectClass =
    "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-accent sm:w-auto";

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal size={16} className="text-accent" />
        <h2 className="text-sm font-semibold text-foreground">
          Filter Photographs
        </h2>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search photographs..."
            className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground-muted focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex">
          <select
            value={year}
            onChange={(e) => onYearChange?.(e.target.value)}
            className={selectClass}
            aria-label="Filter by year"
          >
            <option value="">All Years</option>
            {years.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={event}
            onChange={(e) => onEventChange?.(e.target.value)}
            className={selectClass}
            aria-label="Filter by event"
          >
            <option value="">All Events</option>
            {events.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={photoType}
            onChange={(e) => onPhotoTypeChange?.(e.target.value)}
            className={selectClass}
            aria-label="Filter by photo type"
          >
            <option value="all">All Photos</option>
            <option value="event">Event-linked Photos</option>
            <option value="standalone">Standalone Photos</option>
          </select>

          <select
            value={sort}
            onChange={(e) => onSortChange?.(e.target.value)}
            className={selectClass}
            aria-label="Sort photographs"
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-foreground"
          >
            <X size={14} />
            Clear
          </button>
        )}
      </div>
    </section>
  );
}
