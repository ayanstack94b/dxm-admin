"use client";

import { useEffect, useMemo } from "react";
import { ImagePlus, X, LoaderCircle } from "lucide-react";

export default function GalleryUploadPreview({
  files = [],
  onRemove,
  uploading = false,
}) {
  const previews = useMemo(
    () =>
      files.map((file, index) => ({
        file,
        key: `${file.name}-${file.size}-${file.lastModified}-${index}`,
        url: URL.createObjectURL(file),
      })),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  if (!files.length) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold text-foreground">
            Selected Photographs
          </h3>
          <p className="mt-1 text-[11px] text-foreground-secondary">
            {files.length} photograph{files.length !== 1 ? "s" : ""} selected
          </p>
        </div>

        <span className="rounded-md border border-border bg-background px-2 py-1 text-[10px] font-medium text-foreground-secondary">
          {files.length} / 15
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {previews.map(({ file, key, url }, index) => (
          <article
            key={key}
            className="group overflow-hidden rounded-lg border border-border bg-background"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-surface-elevated">
              <img
                src={url}
                alt={file.name}
                className="h-full w-full object-cover"
              />

              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <LoaderCircle size={22} className="animate-spin text-white" />
                </div>
              )}

              <button
                type="button"
                disabled={uploading}
                onClick={() => onRemove?.(index)}
                aria-label={`Remove ${file.name}`}
                className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-md bg-black/70 text-white opacity-100 transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>

            <div className="p-2.5">
              <p className="truncate text-[11px] font-medium text-foreground">
                {file.name}
              </p>

              <p className="mt-1 text-[10px] text-foreground-muted">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
