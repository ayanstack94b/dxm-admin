"use client";

import { useEffect, useRef, useState } from "react";
import {
  ImagePlus,
  Upload,
  Trash2,
  LoaderCircle,
  Image as ImageIcon,
} from "lucide-react";
import { apiRequest } from "../../../../lib/api.js";
import Image from "next/image.js";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function PosterUploader({ value = null, onChange, error }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState("");
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploadError("");

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setUploadError("Only JPEG and PNG images are supported.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setUploadError("Poster must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("poster", file);

      const response = await apiRequest("/events/admin/upload-poster", {
        method: "POST",
        body: formData,
      });

      if (!response?.image?.url || !response?.image?.publicId) {
        throw new Error("The server returned an invalid poster response.");
      }

      onChange?.({
        url: response.image.url,
        publicId: response.image.publicId,
      });
    } catch (err) {
      setUploadError(err.message || "Poster upload failed. Please try again.");
      setLocalPreview("");
      onChange?.(null);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleRemove = () => {
    setLocalPreview("");
    setUploadError("");
    onChange?.(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const imageUrl = localPreview || value?.url;

  return (
    <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="accent-icon-soft flex size-10 shrink-0 items-center justify-center">
          <ImageIcon size={19} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-foreground">
            Event Poster
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Upload the official artwork for this event.
          </p>
        </div>
      </div>

      {imageUrl ? (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-lg border border-border bg-background">
            <Image
              src={imageUrl}
              alt="Event poster preview"
              width={800}
              height={1100}
              sizes="(max-width: 640px) 100vw, 600px"
              className="mx-auto max-h-[420px] w-full object-contain"
            />

            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                <LoaderCircle size={30} className="animate-spin text-white" />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-foreground-secondary">
              {uploading ? "Uploading poster..." : "Poster uploaded"}
            </p>

            <button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground-secondary hover:border-error hover:text-error disabled:opacity-50"
            >
              <Trash2 size={14} />
              Remove Poster
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex min-h-48 w-full flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background px-5 py-8 text-center hover:border-accent hover:bg-accent-soft disabled:opacity-50"
        >
          {uploading ? (
            <LoaderCircle size={30} className="animate-spin text-accent" />
          ) : (
            <ImagePlus size={30} className="text-foreground-muted" />
          )}

          <span className="mt-3 text-sm font-medium text-foreground">
            {uploading ? "Uploading poster..." : "Click to upload poster"}
          </span>

          <span className="mt-1 text-xs text-foreground-secondary">
            JPEG or PNG · Maximum 5 MB
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileChange}
        className="hidden"
        disabled={uploading}
      />

      {(uploadError || error) && (
        <p className="text-xs text-error">{uploadError || error}</p>
      )}

      <p className="text-xs text-foreground-muted">
        Featured gigs require an uploaded poster. The image is stored in
        Cloudinary and its URL is saved with the event.
      </p>
    </section>
  );
}
