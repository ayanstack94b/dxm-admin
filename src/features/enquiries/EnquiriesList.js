"use client";

import { ChevronLeft, ChevronRight, Inbox, LoaderCircle } from "lucide-react";

import EnquiryCard from "./EnquiryCard";

export default function EnquiriesList({
  enquiries = [],
  loading = false,
  error = "",
  hasFilters = false,
  clearFilters,
  pagination,
  setPagination,
  onSelectEnquiry,
}) {
  const currentPage = pagination?.page || 1;
  const totalPages = pagination?.totalPages || 1;
  const total = pagination?.total || 0;
  const limit = pagination?.limit || 10;

  const start = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const end = Math.min(currentPage * limit, total);

  const changePage = (page) => {
    if (page < 1 || page > totalPages) return;

    setPagination((previous) => ({
      ...previous,
      page,
    }));
  };

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      {/* Inbox header */}
      <div className="flex flex-col gap-2 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Inbox</h2>
          <p className="mt-0.5 text-xs text-foreground-secondary">
            Incoming contact messages
          </p>
        </div>

        <span className="text-xs text-foreground-secondary">
          {total} {total === 1 ? "enquiry" : "enquiries"}
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-foreground-secondary">
          <LoaderCircle size={17} className="animate-spin text-accent" />
          Loading enquiries...
        </div>
      )}

      {/* Empty or error state */}
      {!loading && (
        <>
          {error && (
            <div className="px-4 py-12 text-center">
              <p className="text-sm font-medium text-error">
                Unable to load enquiries
              </p>
              <p className="mt-1 text-xs text-foreground-secondary">{error}</p>
            </div>
          )}

          {!error && enquiries.length === 0 && (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background">
                <Inbox size={19} className="text-foreground-muted" />
              </div>

              <p className="text-sm font-medium text-foreground">
                {hasFilters ? "No matching enquiries" : "Inbox is empty"}
              </p>

              <p className="mt-1 max-w-sm text-xs text-foreground-secondary">
                {hasFilters
                  ? "Try changing your search or filters."
                  : "New contact messages will appear here."}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-xs font-semibold text-accent hover:text-accent-hover"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* Desktop table */}
          {!error && enquiries.length > 0 && (
            <>
              <div className="hidden md:block">
                <table className="w-full table-fixed text-left">
                  <thead className="border-b border-border bg-background/50">
                    <tr className="text-[10px] font-semibold uppercase tracking-wider text-foreground-muted">
                      <th className="w-[25%] px-4 py-3">Sender</th>
                      <th className="w-[20%] px-4 py-3">Subject</th>
                      <th className="w-[16%] px-4 py-3">Category</th>
                      <th className="w-[13%] px-4 py-3">Date</th>
                      <th className="w-[12%] px-4 py-3">Status</th>
                      <th className="w-[14%] px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {enquiries.map((enquiry) => (
                      <EnquiryCard
                        key={enquiry._id}
                        enquiry={enquiry}
                        selected={false}
                        onSelect={() => onSelectEnquiry(enquiry._id)}
                        variant="table"
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-border md:hidden">
                {enquiries.map((enquiry) => (
                  <EnquiryCard
                    key={enquiry._id}
                    enquiry={enquiry}
                    selected={false}
                    onSelect={() => onSelectEnquiry(enquiry._id)}
                    variant="mobile"
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* Pagination */}
      {!loading && !error && total > 0 && (
        <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-foreground-secondary">
            Showing{" "}
            <span className="font-medium text-foreground">
              {start}-{end}
            </span>{" "}
            of <span className="font-medium text-foreground">{total}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changePage(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Previous page"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <span className="min-w-16 text-center text-xs text-foreground-secondary">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => changePage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label="Next page"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
