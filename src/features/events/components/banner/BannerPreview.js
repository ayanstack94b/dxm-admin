"use client";

import { Image as ImageIcon, Trash2, ExternalLink } from "lucide-react";

export default function BannerPreview({ banner, onDelete, deleting = false }) {
  if (!banner) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-background text-foreground-muted">
            <ImageIcon size={19} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              No Events banner found
            </h3>
            <p className="mt-1 text-xs text-foreground-secondary">
              Save the banner configuration to create one.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const isPublished = banner.status === "published";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-foreground">
            Current Events Banner
          </h3>
          <p className="mt-1 text-xs text-foreground-secondary">
            Saved banner configuration
          </p>
        </div>

        <span
          className={`w-fit rounded-full border px-3 py-1 text-xs font-medium ${
            isPublished
              ? "border-success/30 bg-success/10 text-success"
              : "border-border bg-background text-foreground-secondary"
          }`}
        >
          {isPublished ? "Published" : "Draft"}
        </span>
      </div>

      {banner.image?.url ? (
        <div className="relative aspect-[16/6] w-full bg-background">
          <img
            src={banner.image.url}
            alt={banner.title || "Events banner"}
            className="size-full object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/6] items-center justify-center bg-background text-foreground-muted">
          <div className="flex flex-col items-center gap-2">
            <ImageIcon size={26} />
            <span className="text-xs">No banner image uploaded</span>
          </div>
        </div>
      )}

      <div className="space-y-4 p-4">
        <div>
          {banner.eyebrow && (
            <p className="text-[10px] font-semibold uppercase tracking-widest text-accent">
              {banner.eyebrow}
            </p>
          )}

          <h4 className="mt-1 text-lg font-semibold text-foreground">
            {banner.title}
          </h4>

          {banner.subtitle && (
            <p className="mt-1 text-sm text-foreground-secondary">
              {banner.subtitle}
            </p>
          )}
        </div>

        {banner.ctaLabel && (
          <div className="flex items-center gap-2 text-xs text-foreground-secondary">
            <span className="font-medium">CTA:</span>
            <span>{banner.ctaLabel}</span>

            {banner.ctaUrl && (
              <a
                href={banner.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open banner CTA destination"
                className="text-accent hover:underline"
              >
                <ExternalLink size={13} />
              </a>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-foreground-muted">
            Display order: {banner.displayOrder ?? 0}
          </p>

          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-error/30 px-4 py-2.5 text-xs font-medium text-error transition-colors hover:bg-error/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={15} />
            {deleting ? "Deleting..." : "Delete Banner"}
          </button>
        </div>
      </div>
    </div>
  );
}
