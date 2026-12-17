"use client";

import {
  Images,
  CalendarDays,
  MapPin,
  Trash2,
  LoaderCircle,
} from "lucide-react";
import Swal from "sweetalert2";

export default function GalleryCard({ photo, onDelete, onImageClick, deleting = false }) {
  const event = photo?.eventSnapshot;
  const imageUrl = photo?.image?.url;

  const title = event?.title || "Standalone Photograph";
  const location = event?.city || "Standalone collection";
  const date = event?.date || photo?.photoDate;

  const formattedDate = date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Date unavailable";

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Delete photograph?",
      text: "This photograph will be permanently removed from the gallery.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#b91c1c",
      cancelButtonColor: "#525252",
      reverseButtons: true,
      focusCancel: true,
    });

    if (result.isConfirmed) {
      await onDelete?.(photo._id);
    }
  };

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-surface transition-all duration-200 hover:border-accent/40 hover:bg-surface-elevated">
      <div className="relative aspect-[4/3] overflow-hidden bg-background">
        {imageUrl ? (
          <button
            type="button"
            onClick={() => onImageClick?.(photo)}
            aria-label={`View ${title}`}
            className="absolute inset-0 h-full w-full cursor-zoom-in"
          >
            <img
              src={imageUrl}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ) : (
          <div className="flex h-full items-center justify-center text-foreground-muted">
            <Images size={32} strokeWidth={1.5} />
          </div>
        )}

        <div className="absolute left-3 top-3">
          <span className="rounded-md border border-white/10 bg-black/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            {event ? "Event Photo" : "Standalone"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          aria-label="Delete photograph"
          title="Delete photograph"
          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-lg border border-white/10 bg-black/70 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {deleting ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <Trash2 size={16} />
          )}
        </button>
      </div>

      <div className="p-4">
        <h3 className="truncate text-sm font-semibold text-foreground">
          {title}
        </h3>

        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2 text-xs text-foreground-secondary">
            <MapPin size={13} className="shrink-0 text-accent" />
            <span className="truncate">{location}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-foreground-secondary">
            <CalendarDays size={13} className="shrink-0 text-accent" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
