"use client";

import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import EnquiriesHeader from "./EnquiriesHeader";
import EnquiriesFilters from "./EnquiriesFilters";
import EnquiriesList from "./EnquiriesList";
import EnquiryDetailsPanel from "./EnquiryDetailsPanel";

import {
  getEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  archiveEnquiry,
} from "./enquiries";

const PAGE_LIMIT = 10;

const INITIAL_FILTERS = {
  search: "",
  status: "",
  category: "",
};

const INITIAL_PAGINATION = {
  total: 0,
  page: 1,
  limit: PAGE_LIMIT,
  totalPages: 0,
};

export default function EnquiriesHome() {
  // Inbox data
  const [enquiries, setEnquiries] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);

  // Filters
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Inbox loading and error states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Selected enquiry and details states
  const [selectedEnquiryId, setSelectedEnquiryId] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // --------------------------------------------------
  // SEARCH DEBOUNCE
  // --------------------------------------------------

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [filters.search]);

  // --------------------------------------------------
  // FETCH ENQUIRIES
  // --------------------------------------------------

  const fetchEnquiries = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page: pagination.page,
          limit: PAGE_LIMIT,
        };

        if (filters.status) {
          params.status = filters.status;
        }

        if (filters.category) {
          params.category = filters.category;
        }

        if (debouncedSearch) {
          params.search = debouncedSearch;
        }

        const response = await getEnquiries(params, { signal });

        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error("Invalid enquiries response from the server.");
        }

        if (signal?.aborted) return;

        setEnquiries(response.data);

        setPagination((previous) => ({
          ...previous,
          ...(response.pagination || {}),
        }));

        setError("");
        return true;
      } catch (err) {
        if (err.name === "AbortError") return false;

        console.error("Enquiries fetch error:", err);

        setError(err.message || "Failed to load enquiries.");

        return false;
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [pagination.page, filters.status, filters.category, debouncedSearch],
  );

  useEffect(() => {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      fetchEnquiries(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [fetchEnquiries]);

  // --------------------------------------------------
  // FILTER HANDLERS
  // --------------------------------------------------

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

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const hasFilters = Boolean(
    filters.search || filters.status || filters.category,
  );

  // --------------------------------------------------
  // REFRESH
  // --------------------------------------------------

  const handleRefresh = async () => {
    if (loading || refreshing) return;

    setRefreshing(true);

    const success = await fetchEnquiries();

    if (success) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Inbox refreshed successfully",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
        background: "#151515",
        color: "#f5f5f5",
      });
    }
  };

  // --------------------------------------------------
  // FETCH INDIVIDUAL ENQUIRY
  // --------------------------------------------------

  const fetchEnquiryDetails = useCallback(async (enquiryId, signal) => {
    if (!enquiryId) return;

    try {
      setDetailsLoading(true);
      setDetailsError("");
      setSelectedEnquiry(null);

      const response = await getEnquiryById(enquiryId, { signal });

      if (!response?.success || !response.data) {
        throw new Error("Unable to load enquiry details.");
      }

      if (signal?.aborted) return;

      const enquiry = response.data;

      setSelectedEnquiry(enquiry);

      // Opening a new enquiry automatically changes its status
      // to "read" on the backend.
      if (enquiry.status === "read") {
        setEnquiries((previous) =>
          previous.map((item) =>
            item._id === enquiry._id ? { ...item, ...enquiry } : item,
          ),
        );
      }
    } catch (err) {
      if (err.name === "AbortError") return;

      console.error("Enquiry details error:", err);

      setDetailsError(err.message || "Failed to load enquiry details.");
    } finally {
      if (!signal?.aborted) {
        setDetailsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!selectedEnquiryId) return;

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      fetchEnquiryDetails(selectedEnquiryId, controller.signal);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [selectedEnquiryId, fetchEnquiryDetails]);

  // --------------------------------------------------
  // UPDATE ENQUIRY STATUS
  // --------------------------------------------------

  const handleStatusUpdated = async (updatedEnquiry) => {
    if (!updatedEnquiry?._id) return;

    const updatedStatus = updatedEnquiry.status;

    // Update the selected enquiry details.
    setSelectedEnquiry((previous) => ({
      ...previous,
      ...updatedEnquiry,
    }));

    // Update the inbox immediately.
    setEnquiries((previous) => {
      if (filters.status && updatedStatus !== filters.status) {
        return previous.filter((item) => item._id !== updatedEnquiry._id);
      }

      return previous.map((item) =>
        item._id === updatedEnquiry._id ? { ...item, ...updatedEnquiry } : item,
      );
    });

    // Refresh pagination and server results when the active
    // status filter no longer matches the updated enquiry.
    if (filters.status && updatedStatus !== filters.status) {
      setRefreshing(true);
      await fetchEnquiries();
    }
  };

  // --------------------------------------------------
  // ARCHIVE ENQUIRY
  // --------------------------------------------------

  const handleArchive = async (enquiryId) => {
    if (!enquiryId) return;

    try {
      const response = await archiveEnquiry(enquiryId);

      if (response?.success === false) {
        throw new Error(response.message || "Failed to archive enquiry.");
      }

      // Update the inbox immediately.
      setEnquiries((previous) =>
        previous.map((item) =>
          item._id === enquiryId ? { ...item, status: "archived" } : item,
        ),
      );

      setSelectedEnquiry((previous) =>
        previous?._id === enquiryId
          ? { ...previous, status: "archived" }
          : previous,
      );

      // If a specific status filter is active, refresh the inbox
      // because the archived enquiry may no longer match it.
      if (filters.status && filters.status !== "archived") {
        setSelectedEnquiryId(null);
        setSelectedEnquiry(null);
        setRefreshing(true);
        await fetchEnquiries();
      }

      return true;
    } catch (err) {
      console.error("Enquiry archive error:", err);

      throw err;
    }
  };

  // --------------------------------------------------
  // CLOSE DETAILS PANEL
  // --------------------------------------------------

  const handleCloseDetails = () => {
    setSelectedEnquiryId(null);
    setSelectedEnquiry(null);
    setDetailsError("");
  };

  // --------------------------------------------------
  // ESCAPE KEY
  // --------------------------------------------------

  useEffect(() => {
    if (!selectedEnquiryId) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        handleCloseDetails();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedEnquiryId]);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <section className="space-y-6">
      {/* Page header */}
      <EnquiriesHeader
        loading={loading}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />

      {/* Search and filters */}
      <EnquiriesFilters
        filters={filters}
        updateFilter={updateFilter}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
      />

      {/* API error */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-error/30 bg-error/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-error">{error}</p>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="shrink-0 text-xs font-semibold text-error disabled:opacity-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* Enquiries inbox */}
      <EnquiriesList
        enquiries={enquiries}
        loading={loading}
        error={error}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
        pagination={pagination}
        setPagination={setPagination}
        onSelectEnquiry={setSelectedEnquiryId}
      />

      {/* Enquiry details */}
      {selectedEnquiryId && (
        <EnquiryDetailsPanel
          key={selectedEnquiryId}
          enquiry={selectedEnquiry}
          loading={detailsLoading}
          error={detailsError}
          onClose={handleCloseDetails}
          onStatusUpdated={handleStatusUpdated}
          onArchive={handleArchive}
        />
      )}
    </section>
  );
}
