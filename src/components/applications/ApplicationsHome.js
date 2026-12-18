"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ApplicationDetails from "@/components/applications/ApplicationDetails";
import ApplicationsHeader from "@/components/applications/ApplicationsHeader";
import ApplicationsStats from "@/components/applications/ApplicationsStats";
import ApplicationsFilters from "@/components/applications/ApplicationsFilters";
import ApplicationCard from "@/components/applications/ApplicationCard";
import ApplicationsTable from "@/components/applications/ApplicationsTable";



import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  RefreshCw,
  Search,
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
      <ApplicationsHeader
        refreshing={refreshing}
        loading={loading}
        onRefresh={handleRefresh}
      />

      {/* Page-level statistics */}
      <ApplicationsStats
        pageStats={pageStats}
        applicationCount={applications.length}
        totalRecords={pagination.total}
      />

      {/* Filters */}
      <ApplicationsFilters
        filters={filters}
        updateFilter={updateFilter}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
      />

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
      <ApplicationsTable applications={applications}
        loading={loading}
        error={error}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
        pagination={pagination}
        setPagination={setPagination}
        onSelectApplication={setSelectedApplicationId}
        formatApplicationType={formatApplicationType}
        formatDate={formatDate}
        getLocation={getLocation}
      />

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
