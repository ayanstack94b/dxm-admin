"use client";

import { Search } from "lucide-react";

export default function ApplicationsFilters({
  filters,
  updateFilter,
  hasFilters,
  clearFilters,
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-secondary"
          />

          <input
            type="search"
            value={filters.search}
            onChange={(event) => updateFilter("search", event.target.value)}
            placeholder="Search band, email, city..."
            className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-xs text-foreground outline-none placeholder:text-foreground-secondary/60 focus:border-accent"
          />
        </div>

        <select
          value={filters.applicationType}
          onChange={(event) =>
            updateFilter("applicationType", event.target.value)
          }
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-accent"
        >
          <option value="">All application types</option>
          <option value="touring_booking">Touring Inquiry</option>
          <option value="demo_submission">Record Label</option>
        </select>

        <select
          value={filters.status}
          onChange={(event) => updateFilter("status", event.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-accent"
        >
          <option value="">All statuses</option>
          <option value="new">New</option>
          <option value="reviewing">Reviewing</option>
          <option value="replied">Replied</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          value={filters.overdue}
          onChange={(event) => updateFilter("overdue", event.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-accent"
        >
          <option value="">All reminder states</option>
          <option value="true">Overdue only</option>
          <option value="false">Not overdue</option>
        </select>
      </div>

      {hasFilters && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="text-[11px] font-medium text-accent transition-opacity hover:opacity-75"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
