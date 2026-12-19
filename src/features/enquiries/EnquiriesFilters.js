"use client";

import { Search, X } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

const CATEGORY_OPTIONS = [
  { value: "", label: "All categories" },
  { value: "general", label: "General" },
  { value: "event_ticketing", label: "Event ticketing" },
  { value: "band_booking", label: "Band booking" },
  { value: "partnerships", label: "Partnerships" },
  { value: "press_media", label: "Press & media" },
  { value: "other", label: "Other" },
];

const selectClassName =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground outline-none transition-colors focus:border-accent sm:w-auto";

export default function EnquiriesFilters({
  filters,
  updateFilter,
  hasFilters,
  clearFilters,
}) {
  const search = filters?.search ?? "";
  const status = filters?.status ?? "";
  const category = filters?.category ?? "";

  return (
    <section className="rounded-xl border border-border bg-surface p-3 sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative min-w-0 flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => updateFilter("search", event.target.value)}
            placeholder="Search name, email, subject or message..."
            aria-label="Search enquiries"
            className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-9 text-xs text-foreground outline-none transition-colors placeholder:text-foreground-muted focus:border-accent"
          />

          {search && (
            <button
              type="button"
              onClick={() => updateFilter("search", "")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted transition-colors hover:text-foreground"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Status and category filters */}
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <select
            value={status}
            onChange={(event) => updateFilter("status", event.target.value)}
            aria-label="Filter by status"
            className={selectClassName}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(event) => updateFilter("category", event.target.value)}
            aria-label="Filter by category"
            className={selectClassName}
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Clear filters */}
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg px-2 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-foreground lg:self-auto"
          >
            <X size={13} />
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
