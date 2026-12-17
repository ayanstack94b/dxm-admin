"use client";

import { Images } from "lucide-react";
import GalleryCard from "./GalleryCard";

export default function GalleryGrid({
  photos = [],
  loading = false,
  onDelete,
  onImageClick,
  deletingPhotoId,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-xl border border-border bg-surface"
          >
            <div className="aspect-[4/3] animate-pulse bg-surface-elevated" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-surface-elevated" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-surface-elevated" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!photos.length) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-5 py-12 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-background text-accent">
          <Images size={27} />
        </div>

        <h2 className="mt-4 text-base font-semibold text-foreground">
          No photographs found
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-foreground-secondary">
          There are no photographs matching your current filters. Try changing
          your search or filter settings.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {photos.map((photo) => (
        <GalleryCard
          key={photo._id}
          photo={photo}
          onDelete={onDelete}
          onImageClick={onImageClick}
          deleting={deletingPhotoId === photo._id}
        />
      ))}
    </div>
  );
}
