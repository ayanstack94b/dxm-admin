"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Upload, X, Image as ImageIcon } from "lucide-react";

export default function BannerUploader({
  currentImage,
  selectedFile,
  onFileChange,
  disabled = false,
}) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      onFileChange(null, "Only JPG, JPEG and PNG images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      onFileChange(null, "Image size must not exceed 5 MB.");
      return;
    }

    onFileChange(file, "");
  };

  const displayedImage = previewUrl || currentImage?.url;

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Banner Image</h3>
        <p className="mt-1 text-xs text-foreground-secondary">
          Upload a JPG or PNG image. Maximum file size: 5 MB.
        </p>
      </div>

      {displayedImage ? (
        <div className="overflow-hidden rounded-xl border border-border bg-background">
          <div className="relative aspect-[16/6] w-full">
            <img
              src={displayedImage}
              alt="Events banner preview"
              className="size-full object-cover"
            />

            {selectedFile && (
              <span className="absolute left-3 top-3 rounded-md border border-border bg-background/90 px-2.5 py-1 text-[11px] font-medium text-foreground">
                New image preview
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2 text-xs text-foreground-secondary">
              <ImageIcon size={15} className="shrink-0" />
              <span className="truncate">
                {selectedFile ? selectedFile.name : "Current banner image"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {selectedFile && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onFileChange(null, "")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:opacity-50"
                >
                  <X size={14} />
                  Undo
                </button>
              )}

              <label
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-elevated ${
                  disabled ? "pointer-events-none opacity-50" : ""
                }`}
              >
                <Upload size={14} />
                Replace image
                <input
                  type="file"
                  accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  disabled={disabled}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>
      ) : (
        <label
          className={`flex aspect-[16/6] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-background px-4 text-center transition-colors hover:border-accent hover:bg-surface-elevated ${
            disabled ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface text-accent">
            <ImagePlus size={23} />
          </div>

          <div>
            <p className="text-sm font-medium text-foreground">
              Choose banner image
            </p>
            <p className="mt-1 text-xs text-foreground-muted">
              JPG or PNG · Maximum 5 MB
            </p>
          </div>

          <input
            type="file"
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            disabled={disabled}
            className="sr-only"
          />
        </label>
      )}
    </div>
  );
}
