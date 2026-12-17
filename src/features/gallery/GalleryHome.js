"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Swal from "sweetalert2";

import GalleryGrid from "./GalleryGrid";
import GalleryHeader from "./GalleryHeader";
import GalleryStats from "./GalleryStats";
import GalleryFilters from "./GalleryFilters";
import GalleryUploader from "./GalleryUploader";

import {
  getGallery,
  getGalleryEvents,
  uploadGalleryImages,
  deleteGalleryImage,
} from "./gallery";
import { X } from "lucide-react";

const DEFAULT_FILTERS = {
  search: "",
  year: "",
  event: "",
  photoType: "all",
  sort: "latest",
};

const EMPTY_PHOTOS = [];

function getEventId(photo) {
  const event = photo.event || photo.eventId;

  if (typeof event === "string") return event;
  return event?._id || event?.id || "";
}

function getEventLabel(photo, eventId) {
  const event =
    photo.event && typeof photo.event === "object" ? photo.event : {};

  return (
    event.title ||
    event.name ||
    photo.eventTitle ||
    photo.eventName ||
    `Event ${eventId.slice(-6)}`
  );
}

function getPhotoYear(photo) {
  const date = photo.photoDate || photo.createdAt || photo.date;

  if (!date) return "";

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? ""
    : String(parsedDate.getFullYear());
}

function extractEvents(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.events)) return response.events;
  if (Array.isArray(response?.data?.events)) return response.data.events;
  if (Array.isArray(response?.data)) return response.data;

  return [];
}

export default function GalleryHome() {
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [galleryResponse, setGalleryResponse] = useState(null);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [deletingPhotoId, setDeletingPhotoId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const [publishedEvents, setPublishedEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState("");

  const [selectedPhoto, setSelectedPhoto] = useState(null);


  useEffect(() => {
    let cancelled = false;

    async function fetchPublishedEvents() {
      try {
        const response = await getGalleryEvents();
        const eventList = extractEvents(response);

        if (!cancelled) {
          setPublishedEvents(eventList);
          setEventsError("");
        }
      } catch (err) {
        console.error("Gallery Events API Error:", err);

        if (!cancelled) {
          setEventsError(err.message || "Failed to load published events.");
        }
      } finally {
        if (!cancelled) {
          setLoadingEvents(false);
        }
      }
    }

    fetchPublishedEvents();

    return () => {
      cancelled = true;
    };
  }, []);

  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!selectedPhoto) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedPhoto(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPhoto]);


  const initialFetchStarted = useRef(false);

const fetchGallery = useCallback(
  async (params = {}, { manageRefreshing = true } = {}) => {
    try {
      const response = await getGallery({
        page: 1,
        limit: 20,
        ...params,
      });

      setGalleryResponse(response);
      setError("");
      return true;
    } catch (err) {
      console.error("Gallery API Error:", err);
      setError(err.message || "Failed to load Gallery.");
      return false;
    } finally {
      setLoading(false);

      if (manageRefreshing) {
        setRefreshing(false);
      }
    }
  },
  [],
);

  useEffect(() => {
    if (initialFetchStarted.current) return;

    initialFetchStarted.current = true;

    fetchGallery(DEFAULT_FILTERS);
  }, [fetchGallery]);

const handleRefresh = async () => {
  setRefreshing(true);

  const startTime = Date.now();

  try {
    const success = await fetchGallery(filters, {
      manageRefreshing: false,
    });

    if (success) {
      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Gallery refreshed successfully!",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
    }
  } finally {
    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(0, 600 - elapsed);

    if (remainingTime > 0) {
      await new Promise((resolve) => setTimeout(resolve, remainingTime));
    }

    setRefreshing(false);
  }
};

  const handleFilterChange = (key, value) => {
    const nextFilters = {
      ...filters,
      [key]: value,
    };

    setFilters(nextFilters);
    setRefreshing(true);
    fetchGallery(nextFilters);
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setRefreshing(true);
    fetchGallery(DEFAULT_FILTERS);
  };

  const handleDeletePhoto = async (photoId) => {
    if (!photoId || deletingPhotoId) return;

    try {
      setDeletingPhotoId(photoId);
      setDeleteError("");

      await deleteGalleryImage(photoId);

      setGalleryResponse((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          photos: (previous.photos || []).filter(
            (photo) => photo._id !== photoId,
          ),
          pagination: previous.pagination
            ? {
                ...previous.pagination,
                total: Math.max(0, (previous.pagination.total ?? 0) - 1),
              }
            : previous.pagination,
        };
      });

      await Swal.fire({
        title: "Photograph deleted",
        text: "The photograph has been removed from the gallery.",
        icon: "success",
        confirmButtonColor: "#641B32",
      });
    } catch (err) {
      console.error("Gallery Delete Error:", err);
      setDeleteError(err.message || "Failed to delete photograph.");
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const handleUpload = async ({ files, eventId, photoDate }) => {
    if (uploading) return;

    try {
      setUploading(true);

      const response = await uploadGalleryImages({
        files,
        eventId,
        photoDate,
      });

      console.log("Gallery Upload Response:", response);

      await Swal.fire({
        title: "Upload successful",
        text: `${files.length} photograph${files.length !== 1 ? "s" : ""} uploaded successfully.`,
        icon: "success",
        confirmButtonColor: "#641B32",
      });

      setIsUploaderOpen(false);

      setRefreshing(true);
      await fetchGallery(filters);
    } catch (err) {
      console.error("Gallery Upload Error:", err);

      await Swal.fire({
        title: "Upload failed",
        text: err.message || "Failed to upload photographs.",
        icon: "error",
        confirmButtonColor: "#641B32",
      });
    } finally {
      setUploading(false);
    }
  };

  const photos = galleryResponse?.photos || EMPTY_PHOTOS;

  const stats = useMemo(() => {
    const eventPhotos = photos.filter((photo) => Boolean(getEventId(photo)));

    const standalonePhotos = photos.filter((photo) => !getEventId(photo));

    const representedEvents = new Set(
      eventPhotos.map((photo) => getEventId(photo)).filter(Boolean),
    );

    return {
      totalPhotos: galleryResponse?.pagination?.total ?? photos.length,
      eventLinked: eventPhotos.length,
      standalone: standalonePhotos.length,
      eventsRepresented: representedEvents.size,
    };
  }, [galleryResponse, photos]);

  const years = useMemo(() => {
    const uniqueYears = [...new Set(photos.map(getPhotoYear).filter(Boolean))];

    return uniqueYears
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => ({
        value: year,
        label: year,
      }));
  }, [photos]);

  const events = useMemo(() => {
    return publishedEvents
      .filter((event) => Number(event.galleryPhotoCount ?? 0) > 0)
      .map((event) => ({
        value: event._id,
        label: event.title || "Untitled event",
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [publishedEvents]);

  return (
    <section className="space-y-6">
      <GalleryHeader
        onUpload={() => setIsUploaderOpen(true)}
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      <GalleryStats stats={stats} loading={loading} />

      <GalleryFilters
        search={filters.search}
        year={filters.year}
        event={filters.event}
        photoType={filters.photoType}
        sort={filters.sort}
        years={years}
        events={events}
        onSearchChange={(value) => handleFilterChange("search", value)}
        onYearChange={(value) => handleFilterChange("year", value)}
        onEventChange={(value) => handleFilterChange("event", value)}
        onPhotoTypeChange={(value) => {
          const nextFilters = {
            ...filters,
            photoType: value,
            event: value === "standalone" ? "" : filters.event,
          };

          setFilters(nextFilters);
          setRefreshing(true);
          fetchGallery(nextFilters);
        }}
        onSortChange={(value) => handleFilterChange("sort", value)}
        onClear={handleClearFilters}
      />

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {error}
        </div>
      )}

      {deleteError && (
        <div
          role="alert"
          className="rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {deleteError}
        </div>
      )}

      {!error && (
        <GalleryGrid
          photos={photos}
          loading={loading}
          onDelete={handleDeletePhoto}
          onImageClick={setSelectedPhoto}
          deletingPhotoId={deletingPhotoId}
        />
      )}

      {selectedPhoto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Photograph preview"
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Close photograph preview"
            className="absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:bg-white/20"
          >
            <X size={22} />
          </button>

          <div
            className="relative flex max-h-[90vh] max-w-[95vw] items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedPhoto.image?.url}
              alt={selectedPhoto.eventSnapshot?.title || "Gallery photograph"}
              className="max-h-[85vh] max-w-full rounded-lg object-contain shadow-2xl"
            />
          </div>
        </div>
      )}

      {isUploaderOpen && (
        <>
          {loadingEvents ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-5 py-4 text-sm text-foreground">
                <span className="size-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                Loading published events...
              </div>
            </div>
          ) : eventsError ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5">
                <h3 className="font-semibold text-foreground">
                  Unable to load events
                </h3>

                <p className="mt-2 text-sm text-error">{eventsError}</p>

                <div className="mt-5 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsUploaderOpen(false)}
                    className="rounded-lg border border-border px-4 py-2 text-xs text-foreground-secondary"
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLoadingEvents(true);
                      setEventsError("");

                      getGalleryEvents()
                        .then((response) => {
                          setPublishedEvents(extractEvents(response));
                        })
                        .catch((err) => {
                          setEventsError(
                            err.message || "Failed to load published events.",
                          );
                        })
                        .finally(() => {
                          setLoadingEvents(false);
                        });
                    }}
                    className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <GalleryUploader
              events={publishedEvents}
              onUpload={handleUpload}
              uploading={uploading}
              onClose={() => setIsUploaderOpen(false)}
            />
          )}
        </>
      )}
    </section>
  );
}
