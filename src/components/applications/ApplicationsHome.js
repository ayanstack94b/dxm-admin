"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  FileText,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import Swal from "sweetalert2";

const API_ENDPOINT = "/band-applications/admin";
const PAGE_LIMIT = 10;

const APPLICATION_TYPES = [
  { value: "", label: "All application types" },
  { value: "touring_booking", label: "Touring Inquiry" },
  { value: "demo_submission", label: "Record Label" },
];

const APPLICATION_STATUSES = [
  { value: "", label: "All statuses" },
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "replied", label: "Replied" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_OPTIONS = APPLICATION_STATUSES.filter((status) => status.value);

const STATUS_STYLES = {
  new: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  reviewing: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  replied: "border-purple-500/20 bg-purple-500/10 text-purple-400",
  accepted: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  rejected: "border-red-500/20 bg-red-500/10 text-red-400",
};

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

function formatApplicationType(type) {
  return type === "touring_booking" ? "Touring Inquiry" : "Record Label";
}

function formatStatus(status) {
  if (!status) return "Unknown";

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getReminderState(application) {
  if (application.status !== "new" || !application.reminderDueAt) {
    return null;
  }

  const dueDate = new Date(application.reminderDueAt);

  if (Number.isNaN(dueDate.getTime())) return null;

  return dueDate.getTime() < Date.now() ? "Overdue" : "Pending";
}

function getLocation(application) {
  return (
    [application.city, application.country].filter(Boolean).join(", ") || "—"
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
        STATUS_STYLES[status] ||
        "border-border bg-surface-elevated text-foreground-secondary"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-foreground-secondary">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          <p className="mt-1 text-[11px] text-foreground-secondary">
            {description}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface-elevated p-2.5 text-accent">
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

function DetailLink({ label, url }) {
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-center gap-1.5 break-all text-xs text-accent transition-opacity hover:opacity-75"
    >
      {label}
      <ExternalLink size={12} className="shrink-0" />
    </a>
  );
}

function DetailSection({ title, children }) {
  return (
    <section className="border-t border-border pt-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-foreground-secondary">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function DetailField({ label, value }) {
  if (!value || (Array.isArray(value) && value.length === 0)) return null;

  return (
    <div>
      <p className="text-[11px] text-foreground-secondary">{label}</p>
      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-foreground">
        {Array.isArray(value) ? value.join(", ") : value}
      </p>
    </div>
  );
}

function ApplicationDetails({
  application,
  loading,
  error,
  onClose,
  onStatusUpdated,
}) {
  const [nextStatus, setNextStatus] = useState(application?.status || "new");

  const [rejectionReason, setRejectionReason] = useState(
    application?.rejectionReason || "",
  );

  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");

  const handleStatusUpdate = async () => {
    if (!application?._id || !nextStatus || updating) return;

    if (nextStatus === "rejected" && !rejectionReason.trim()) {
      setUpdateError("A rejection reason is required.");
      return;
    }

    try {
      setUpdating(true);
      setUpdateError("");
      setUpdateSuccess("");

      const body = { status: nextStatus };

      if (nextStatus === "rejected") {
        body.rejectionReason = rejectionReason.trim();
      }

      const response = await apiRequest(
        `${API_ENDPOINT}/${application._id}/status`,
        {
          method: "PATCH",
          body,
        },
      );

      if (!response?.success || !response?.data) {
        throw new Error("The application status could not be updated.");
      }

      setUpdateSuccess("Application status updated.");
      onStatusUpdated(response.data);
    } catch (err) {
      setUpdateError(err.message || "Failed to update application status.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-black/70 backdrop-blur-sm">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close application details"
        className="absolute inset-0 cursor-default"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Application details"
        className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-border bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
              Application details
            </p>
            <h2 className="mt-1 text-lg font-semibold text-foreground">
              {application?.bandName || "Loading application"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border border-border p-2 text-foreground-secondary transition-colors hover:bg-surface-elevated"
          >
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <RefreshCw size={20} className="animate-spin text-accent" />
          </div>
        ) : error ? (
          <div className="m-5 rounded-lg border border-error/30 bg-error/10 p-4 text-sm text-error">
            {error}
          </div>
        ) : application ? (
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={application.status} />
              <span className="rounded-full border border-border px-2.5 py-1 text-[10px] font-medium text-foreground-secondary">
                {formatApplicationType(application.applicationType)}
              </span>
            </div>

            <DetailSection title="Band information">
              <DetailField label="Band name" value={application.bandName} />
              <DetailField label="Location" value={getLocation(application)} />
              <DetailField label="Genres" value={application.genres} />
              <DetailField
                label="Introduction"
                value={application.introduction}
              />
              <DetailField
                label="Submitted"
                value={formatDate(application.createdAt)}
              />
            </DetailSection>

            <DetailSection title="Contact information">
              <DetailField
                label="Contact person"
                value={application.contactPerson}
              />
              <DetailField
                label="Official email"
                value={application.officialEmail}
              />
              <DetailField label="Instagram" value={application.instagramUrl} />
            </DetailSection>

            <DetailSection title="Application materials">
              <div className="space-y-2">
                <DetailLink
                  label="Electronic Press Kit (EPK)"
                  url={application.epkLink}
                />
                <DetailLink label="Band logo" url={application.logoLink} />
                <DetailLink
                  label="Live video"
                  url={application.liveVideoLink}
                />
              </div>

              {application.musicLinks?.length > 0 && (
                <div>
                  <p className="mb-2 text-[11px] text-foreground-secondary">
                    Music links
                  </p>
                  <div className="space-y-1.5">
                    {application.musicLinks.map((link, index) => (
                      <DetailLink
                        key={`${link.url}-${index}`}
                        label={link.label || `Music link ${index + 1}`}
                        url={link.url}
                      />
                    ))}
                  </div>
                </div>
              )}

              {application.albumLinks?.length > 0 && (
                <div>
                  <p className="mb-2 text-[11px] text-foreground-secondary">
                    Album links
                  </p>
                  <div className="space-y-1.5">
                    {application.albumLinks.map((link, index) => (
                      <DetailLink
                        key={`${link.url}-${index}`}
                        label={link.label || `Album link ${index + 1}`}
                        url={link.url}
                      />
                    ))}
                  </div>
                </div>
              )}

              {application.socialLinks?.length > 0 && (
                <div>
                  <p className="mb-2 text-[11px] text-foreground-secondary">
                    Other social links
                  </p>
                  <div className="space-y-1.5">
                    {application.socialLinks.map((link, index) => (
                      <DetailLink
                        key={`${link.url}-${index}`}
                        label={link.label || `Social link ${index + 1}`}
                        url={link.url}
                      />
                    ))}
                  </div>
                </div>
              )}
            </DetailSection>

            {application.applicationType === "touring_booking" ? (
              <DetailSection title="Touring information">
                <DetailField
                  label="Touring experience"
                  value={application.touringExperience}
                />
                <DetailField
                  label="Preferred regions"
                  value={application.preferredRegions}
                />
              </DetailSection>
            ) : (
              <DetailSection title="Record label information">
                <DetailField
                  label="Release status"
                  value={application.releaseStatus}
                />
                <DetailField
                  label="Discography"
                  value={application.discography}
                />
                <DetailField
                  label="Upcoming releases"
                  value={application.upcomingReleases}
                />
                <DetailField
                  label="Partnership goals"
                  value={application.partnershipGoals}
                />
              </DetailSection>
            )}

            <DetailSection title="Additional information">
              <DetailField
                label="Additional requirements"
                value={application.additionalRequirements}
              />
              <DetailField
                label="Reviewed by"
                value={application.reviewedBy?.name}
              />
              <DetailField
                label="Reviewed on"
                value={formatDate(application.reviewedAt)}
              />
              <DetailField
                label="Replied by"
                value={application.repliedBy?.name}
              />
              <DetailField
                label="Replied on"
                value={formatDate(application.repliedAt)}
              />
              <DetailField
                label="Rejection reason"
                value={application.rejectionReason}
              />
            </DetailSection>

            <DetailSection title="Review status">
              <div>
                <label
                  htmlFor="application-status"
                  className="mb-2 block text-xs font-medium text-foreground-secondary"
                >
                  Update status
                </label>
                <select
                  id="application-status"
                  value={nextStatus}
                  onChange={(event) => setNextStatus(event.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {nextStatus === "rejected" && (
                <div>
                  <label
                    htmlFor="rejection-reason"
                    className="mb-2 block text-xs font-medium text-foreground-secondary"
                  >
                    Rejection reason (required)
                  </label>
                  <textarea
                    id="rejection-reason"
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    maxLength={500}
                    rows={3}
                    placeholder="Enter the reason for declining this application..."
                    className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-foreground-secondary/60 focus:border-accent"
                  />
                  <p className="mt-1 text-right text-[10px] text-foreground-secondary">
                    {rejectionReason.length}/500
                  </p>
                </div>
              )}

              {updateError && (
                <p role="alert" className="text-xs text-error">
                  {updateError}
                </p>
              )}

              {updateSuccess && (
                <p role="status" className="text-xs text-emerald-400">
                  {updateSuccess}
                </p>
              )}

              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={updating || nextStatus === application.status}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {updating && <RefreshCw size={14} className="animate-spin" />}
                {updating ? "Saving..." : "Save status"}
              </button>

              <p className="text-[11px] leading-relaxed text-foreground-secondary">
                Marking an application as Replied means an admin has manually
                sent an email response. Accepting an application does not
                confirm a booking or record deal.
              </p>
            </DetailSection>
          </div>
        ) : null}
      </aside>
    </div>
  );
}

export default function ApplicationsHome() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    pages: 0,
  });
  const isManualRefresh = useRef(false);
  const [filters, setFilters] = useState({
    search: "",
    applicationType: "",
    status: "",
    overdue: "",
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [selectedApplicationId, setSelectedApplicationId] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [filters.search]);

  const fetchApplications = useCallback(
    async (signal) => {
      try {
        const params = new URLSearchParams({
          page: String(pagination.page),
          limit: String(PAGE_LIMIT),
        });

        if (filters.applicationType) {
          params.set("applicationType", filters.applicationType);
        }

        if (filters.status) {
          params.set("status", filters.status);
        }

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        if (filters.overdue) {
          params.set("overdue", filters.overdue);
        }

        const response = await apiRequest(
          `${API_ENDPOINT}?${params.toString()}`,
          { signal },
        );

        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error("The applications response was invalid.");
        }

        // SUCCESS ALERT
        if (isManualRefresh.current) {
          isManualRefresh.current = false;

          Swal.fire({
            toast: true,
            position: "top-end",
            icon: "success",
            title: "Applications refreshed successfully",
            showConfirmButton: false,
            timer: 1800,
            timerProgressBar: true,
          });
        }
        // SUCCESS ALERT

        setApplications(response.data);

        setPagination((previous) => ({
          ...previous,
          ...(response.pagination || {}),
        }));

        setError("");
      } catch (err) {
        isManualRefresh.current = false;
        console.error("Applications fetch error:", err);
        if (err.name === "AbortError") return;

        setError(err.message || "Failed to load applications.");
      } finally {
        if (!signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [
      pagination.page,
      filters.applicationType,
      filters.status,
      filters.overdue,
      debouncedSearch,
    ],
  );

  useEffect(() => {
    console.log("Applications fetch effect triggered", {
      retryCount,
    });

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      fetchApplications(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [fetchApplications, retryCount]);

  const fetchApplicationDetails = useCallback(async (applicationId, signal) => {
    if (!applicationId) return;

    try {
      setDetailsLoading(true);
      setDetailsError("");
      setSelectedApplication(null);

      const response = await apiRequest(`${API_ENDPOINT}/${applicationId}`, {
        signal,
      });

      if (!response?.success || !response.data) {
        throw new Error("Unable to load application details.");
      }

      setSelectedApplication(response.data);
    } catch (err) {
      if (err.name === "AbortError") return;

      setDetailsError(err.message || "Failed to load application details.");
    } finally {
      if (!signal.aborted) {
        setDetailsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!selectedApplicationId) return;

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      fetchApplicationDetails(selectedApplicationId, controller.signal);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [selectedApplicationId, fetchApplicationDetails]);

  useEffect(() => {
    if (!selectedApplicationId) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedApplicationId(null);
        setSelectedApplication(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedApplicationId]);

  const pageStats = useMemo(() => {
    return {
      new: applications.filter((item) => item.status === "new").length,
      reviewing: applications.filter((item) => item.status === "reviewing")
        .length,
      replied: applications.filter((item) => item.status === "replied").length,
      overdue: applications.filter(
        (item) => getReminderState(item) === "Overdue",
      ).length,
    };
  }, [applications]);

  const updateFilter = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const handleRefresh = () => {
    isManualRefresh.current = true;

    setRefreshing(true);
    setRetryCount((previous) => previous + 1);
  };

  const handleStatusUpdated = (updatedApplication) => {
    setSelectedApplication(updatedApplication);

    setApplications((previous) =>
      previous.map((item) =>
        item._id === updatedApplication._id
          ? { ...item, ...updatedApplication }
          : item,
      ),
    );

    setRetryCount((count) => count + 1);
  };

  const handleCloseDetails = () => {
    setSelectedApplicationId(null);
    setSelectedApplication(null);
    setDetailsError("");
  };

  const hasFilters = Boolean(
    filters.search ||
    filters.applicationType ||
    filters.status ||
    filters.overdue,
  );

  const clearFilters = () => {
    setFilters({
      search: "",
      applicationType: "",
      status: "",
      overdue: "",
    });

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  return (
    <section className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-px w-5 bg-accent" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
              Band Management
            </p>
          </div>

          <div className="mt-2 flex items-center gap-2.5">
            <FileText size={23} className="text-accent" />
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Band Applications
            </h1>
          </div>

          <p className="mt-1 text-sm text-foreground-secondary">
            Review touring inquiries and record label submissions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-border bg-surface px-3 py-2.5 text-xs font-semibold text-foreground transition-all duration-200 hover:border-accent/50 hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Page-level statistics */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground-secondary">
            Current page overview
          </h2>
          <span className="text-[10px] text-foreground-secondary">
            {applications.length} of {pagination.total} total records
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            label="New"
            value={pageStats.new}
            icon={FileText}
            description="Awaiting review on this page"
          />
          <StatCard
            label="Reviewing"
            value={pageStats.reviewing}
            icon={Clock3}
            description="Currently under evaluation"
          />
          <StatCard
            label="Replied"
            value={pageStats.replied}
            icon={CheckCircle2}
            description="Manual email response sent"
          />
          <StatCard
            label="Overdue"
            value={pageStats.overdue}
            icon={AlertCircle}
            description="Past initial response deadline"
          />
        </div>
      </div>

      {/* Filters */}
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
            {APPLICATION_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(event) => updateFilter("status", event.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-accent"
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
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

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-error/30 bg-error/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-error">{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-error"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        </div>
      )}

      {/* Applications table */}
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-col gap-1 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Submitted applications
            </h2>
            <p className="mt-1 text-[11px] text-foreground-secondary">
              Select an application to inspect its details and update its
              status.
            </p>
          </div>
          <span className="text-xs text-foreground-secondary">
            {pagination.total} records
          </span>
        </div>

        {loading && applications.length === 0 ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-lg bg-surface-elevated"
              />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <FileText
              size={28}
              className="mx-auto text-foreground-secondary/50"
            />
            <h3 className="mt-3 text-sm font-semibold text-foreground">
              No applications found
            </h3>
            <p className="mt-1 text-xs text-foreground-secondary">
              {hasFilters
                ? "Try changing or clearing your filters."
                : "New band applications will appear here."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-xs font-semibold text-accent"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead className="border-b border-border bg-background/50">
                  <tr className="text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground-secondary">
                    <th className="px-5 py-3">Band</th>
                    <th className="px-4 py-3">Application</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3">Reminder</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {applications.map((application) => {
                    const reminderState = getReminderState(application);

                    return (
                      <tr
                        key={application._id}
                        className="transition-colors hover:bg-surface-elevated/50"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-foreground">
                            {application.bandName || "Unnamed band"}
                          </p>
                          <p className="mt-1 text-[11px] text-foreground-secondary">
                            {application.officialEmail || "No email provided"}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-xs text-foreground-secondary">
                          {formatApplicationType(application.applicationType)}
                        </td>

                        <td className="px-4 py-4 text-xs text-foreground-secondary">
                          {getLocation(application)}
                        </td>

                        <td className="px-4 py-4 text-xs text-foreground-secondary">
                          {formatDate(application.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          {reminderState ? (
                            <span
                              className={`text-[10px] font-semibold ${
                                reminderState === "Overdue"
                                  ? "text-error"
                                  : "text-foreground-secondary"
                              }`}
                            >
                              {reminderState}
                            </span>
                          ) : (
                            <span className="text-[10px] text-foreground-secondary">
                              —
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={application.status} />
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedApplicationId(application._id)
                            }
                            className="rounded-lg border border-border px-3 py-2 text-[11px] font-semibold text-foreground-secondary transition-colors hover:border-accent hover:text-accent"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile application cards */}
            <div className="divide-y divide-border md:hidden">
              {applications.map((application) => {
                const reminderState = getReminderState(application);

                return (
                  <button
                    key={application._id}
                    type="button"
                    onClick={() => setSelectedApplicationId(application._id)}
                    className="block w-full p-4 text-left transition-colors hover:bg-surface-elevated/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {application.bandName || "Unnamed band"}
                        </p>
                        <p className="mt-1 truncate text-[11px] text-foreground-secondary">
                          {application.officialEmail || "No email provided"}
                        </p>
                      </div>
                      <StatusBadge status={application.status} />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-foreground-secondary">
                      <span>
                        {formatApplicationType(application.applicationType)}
                      </span>
                      <span>{getLocation(application)}</span>
                      <span>{formatDate(application.createdAt)}</span>
                      {reminderState === "Overdue" && (
                        <span className="font-semibold text-error">
                          Overdue
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-[11px] text-foreground-secondary">
              Page {pagination.page} of {pagination.pages} · {pagination.total}{" "}
              applications
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1 || loading}
                onClick={() =>
                  setPagination((previous) => ({
                    ...previous,
                    page: previous.page - 1,
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <button
                type="button"
                disabled={pagination.page >= pagination.pages || loading}
                onClick={() =>
                  setPagination((previous) => ({
                    ...previous,
                    page: previous.page + 1,
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Application details panel */}
      {selectedApplicationId && (
        <ApplicationDetails
          key={`${selectedApplicationId}-${selectedApplication?._id || "loading"}`}
          application={selectedApplication}
          loading={detailsLoading}
          error={detailsError}
          onClose={handleCloseDetails}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </section>
  );
}
