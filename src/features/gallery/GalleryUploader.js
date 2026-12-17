"use client";

import { useRef, useState } from "react";
import {
  Upload,
  X,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import GalleryEventSelector from "./GalleryEventSelector";
import GalleryUploadPreview from "./GalleryUploadPreview";

const MAX_FILES = 15;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png"];

export default function GalleryUploader({
  events = [],
  onUpload,
  uploading = false,
  onClose,
}) {
  const fileInputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [mode, setMode] = useState("standalone");
  const [eventId, setEventId] = useState("");
  const [photoDate, setPhotoDate] = useState("");
  const [validationError, setValidationError] = useState("");

  const selectedEvent = events.find((event) => event._id === eventId);

  const handleFileSelection = (selectedFiles) => {
    setValidationError("");

    const incomingFiles = Array.from(selectedFiles || []);

    if (!incomingFiles.length) return;

    const invalidType = incomingFiles.find(
      (file) => !ALLOWED_TYPES.includes(file.type),
    );

    if (invalidType) {
      setValidationError(
        `${invalidType.name}: Only JPG, JPEG and PNG files are allowed.`,
      );
      return;
    }

    const oversizedFile = incomingFiles.find(
      (file) => file.size > MAX_FILE_SIZE,
    );

    if (oversizedFile) {
      setValidationError(
        `${oversizedFile.name}: File size cannot exceed 5 MB.`,
      );
      return;
    }

    if (files.length + incomingFiles.length > MAX_FILES) {
      setValidationError(
        `You can upload a maximum of ${MAX_FILES} photographs per request.`,
      );
      return;
    }

    setFiles((previous) => [...previous, ...incomingFiles]);
  };

  const handleRemoveFile = (index) => {
    setFiles((previous) => previous.filter((_, i) => i !== index));
    setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    if (!files.length) {
      setValidationError("Please select at least one photograph.");
      return;
    }

    if (mode === "event" && !eventId) {
      setValidationError("Please select an event.");
      return;
    }

    if (mode === "event" && selectedEvent) {
      const remainingSlots = Number(selectedEvent.remainingPhotoSlots ?? 0);

      if (files.length > remainingSlots) {
        setValidationError(
          `This event has only ${remainingSlots} photo slots remaining. Remove some photographs to continue.`,
        );
        return;
      }
    }

    await onUpload?.({
      files,
      eventId: mode === "event" ? eventId : "",
      photoDate,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Upload Photographs
            </h2>
            <p className="mt-1 text-xs text-foreground-secondary">
              Add photographs to the DXM India gallery.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            aria-label="Close uploader"
            className="flex size-9 items-center justify-center rounded-lg text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-foreground disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label className="mb-2 block text-xs font-semibold text-foreground">
              Upload Mode
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setMode("standalone");
                  setEventId("");
                  setValidationError("");
                }}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  mode === "standalone"
                    ? "border-accent bg-accent/10"
                    : "border-border bg-background hover:bg-surface-elevated"
                }`}
              >
                <p className="text-sm font-semibold text-foreground">
                  Standalone
                </p>
                <p className="mt-1 text-xs text-foreground-secondary">
                  Independent photographs
                </p>
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setMode("event");
                  setValidationError("");
                }}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  mode === "event"
                    ? "border-accent bg-accent/10"
                    : "border-border bg-background hover:bg-surface-elevated"
                }`}
              >
                <p className="text-sm font-semibold text-foreground">
                  Event-linked
                </p>
                <p className="mt-1 text-xs text-foreground-secondary">
                  Associate with an event
                </p>
              </button>
            </div>
          </div>

          {mode === "event" && (
            <GalleryEventSelector
              events={events}
              value={eventId}
              onChange={(value) => {
                setEventId(value);
                setValidationError("");
              }}
              disabled={uploading}
            />
          )}

          <div>
            <label
              htmlFor="gallery-photo-date"
              className="mb-2 block text-xs font-semibold text-foreground"
            >
              Photograph Date
              <span className="ml-1 font-normal text-foreground-muted">
                (Optional)
              </span>
            </label>

            <div className="relative">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
              />
              <input
                id="gallery-photo-date"
                type="date"
                value={photoDate}
                onChange={(e) => setPhotoDate(e.target.value)}
                disabled={uploading}
                className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-3 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              multiple
              hidden
              onChange={(e) => {
                handleFileSelection(e.target.files);
                e.target.value = "";
              }}
            />

            <button
              type="button"
              disabled={uploading || files.length >= MAX_FILES}
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-36 w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-4 py-6 text-center transition-colors hover:border-accent hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-50"
            >
              <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-surface text-accent">
                <Upload size={22} />
              </div>

              <p className="mt-3 text-sm font-semibold text-foreground">
                Choose photographs
              </p>

              <p className="mt-1 text-xs text-foreground-secondary">
                JPG, JPEG or PNG · Maximum 5 MB each
              </p>

              <p className="mt-1 text-xs text-foreground-muted">
                Up to 15 photographs per request
              </p>
            </button>
          </div>

          {files.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setFiles([]);
                    setValidationError("");
                  }}
                  className="text-xs text-foreground-secondary transition-colors hover:text-error disabled:opacity-50"
                >
                  Clear all photographs
                </button>
              </div>

              <GalleryUploadPreview
                files={files}
                onRemove={handleRemoveFile}
                uploading={uploading}
              />
            </div>
          )}

          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-3 text-xs text-error"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="rounded-lg border border-border px-4 py-2.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={uploading || !files.length}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <LoaderCircle size={15} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={15} />
                  Upload ({files.length})
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
