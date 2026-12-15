"use client";

import { useCallback, useEffect, useState } from "react";
import { Save, Loader2, RefreshCw } from "lucide-react";

import { apiRequest } from "@/lib/api";
import BannerPreview from "./BannerPreview";
import BannerUploader from "./BannerUploader";

const INITIAL_FORM = {
  title: "Events",
  eyebrow: "",
  subtitle: "",
  ctaLabel: "",
  ctaUrl: "",
  displayOrder: "1",
  status: "published",
};

export default function BannerManagement() {
  const [banner, setBanner] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  
const loadBanner = useCallback(async () => {
  try {
    const response = await apiRequest("/banners/admin");
    const banners = response?.banners || [];

    const eventsBanner = banners.find(
      (item) => item.title?.trim().toLowerCase() === "events",
    );

    setBanner(eventsBanner || null);

    if (eventsBanner) {
      setFormData({
        title: eventsBanner.title || "Events",
        eyebrow: eventsBanner.eyebrow || "",
        subtitle: eventsBanner.subtitle || "",
        ctaLabel: eventsBanner.ctaLabel || "",
        ctaUrl: eventsBanner.ctaUrl || "",
        displayOrder: String(eventsBanner.displayOrder ?? 1),
        status: eventsBanner.status || "draft",
      });
    } else {
      setFormData(INITIAL_FORM);
    }

    setSelectedFile(null);
    setError("");
  } catch (err) {
    setError(err.message || "Failed to load the Events banner.");
  } finally {
    setLoading(false);
  }
}, []);

useEffect(() => {
  let cancelled = false;

  const initialize = async () => {
    try {
      const response = await apiRequest("/banners/admin");
      const banners = response?.banners || [];

      if (cancelled) return;

      const eventsBanner = banners.find(
        (item) => item.title?.trim().toLowerCase() === "events",
      );

      setBanner(eventsBanner || null);

      if (eventsBanner) {
        setFormData({
          title: eventsBanner.title || "Events",
          eyebrow: eventsBanner.eyebrow || "",
          subtitle: eventsBanner.subtitle || "",
          ctaLabel: eventsBanner.ctaLabel || "",
          ctaUrl: eventsBanner.ctaUrl || "",
          displayOrder: String(eventsBanner.displayOrder ?? 1),
          status: eventsBanner.status || "draft",
        });
      }

      setSelectedFile(null);
    } catch (err) {
      if (!cancelled) {
        setError(err.message || "Failed to load the Events banner.");
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  initialize();

  return () => {
    cancelled = true;
  };
}, []);

  const handleRefresh = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    await loadBanner();
  };


  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleFileChange = (file, validationError = "") => {
    setSelectedFile(file);
    setError(validationError);
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      setError("Banner title is required.");
      return;
    }

    if (formData.ctaUrl.trim()) {
      try {
        const url = new URL(formData.ctaUrl.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        setError("Please enter a valid HTTP or HTTPS CTA URL.");
        return;
      }
    }

    const displayOrder = Number(formData.displayOrder);

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
      setError("Display order must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let image = banner?.image;

      // Upload the selected image first.
      if (selectedFile) {
        const uploadData = new FormData();
        uploadData.append("banner", selectedFile);

        const uploadResponse = await apiRequest("/banners/admin/upload-image", {
          method: "POST",
          body: uploadData,
        });

        image = uploadResponse?.image;

        if (!image?.url || !image?.publicId) {
          throw new Error(
            "Image upload did not return valid image information.",
          );
        }
      }

      const payload = {
        title: formData.title.trim(),
        eyebrow: formData.eyebrow.trim(),
        subtitle: formData.subtitle.trim(),
        ctaLabel: formData.ctaLabel.trim(),
        ctaUrl: formData.ctaUrl.trim(),
        displayOrder,
        status: formData.status,
      };

      if (image) {
        payload.image = image;
      }

      if (banner?._id) {
        await apiRequest(`/banners/admin/${banner._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/banners/admin", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setSelectedFile(null);
      setSuccess("Events banner saved successfully.");

      await loadBanner();
      setSuccess("Events banner saved successfully.");
    } catch (err) {
      setError(err.message || "Failed to save the Events banner.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!banner?._id) return;

    const confirmed = window.confirm(
      "Permanently delete the Events banner and its Cloudinary image? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await apiRequest(`/banners/admin/${banner._id}`, {
        method: "DELETE",
      });

      setBanner(null);
      setFormData(INITIAL_FORM);
      setSelectedFile(null);
      setSuccess("Events banner deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete the Events banner.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-foreground-secondary">
        <Loader2 size={19} className="animate-spin" />
        Loading Events banner...
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Section heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-px w-5 bg-accent" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
              Website Content
            </p>
          </div>

          <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Events Page Banner
          </h2>

          <p className="mt-1 text-sm text-foreground-secondary">
            Manage the banner displayed on the public Events page.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={saving || deleting}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
        >
          {success}
        </div>
      )}

      {/* Current banner */}
      <BannerPreview
        banner={banner}
        onDelete={handleDelete}
        deleting={deleting}
      />

      {/* Editor */}
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-xl border border-border bg-surface p-4 sm:p-6"
      >
        <div>
          <h3 className="font-semibold text-foreground">
            {banner ? "Edit Banner" : "Create Events Banner"}
          </h3>
          <p className="mt-1 text-xs text-foreground-secondary">
            Update the banner content and image.
          </p>
        </div>

        <BannerUploader
          currentImage={banner?.image}
          selectedFile={selectedFile}
          onFileChange={handleFileChange}
          disabled={saving || deleting}
        />

        {/* Title */}
        <div className="space-y-2">
          <label
            htmlFor="banner-title"
            className="text-sm font-medium text-foreground"
          >
            Title <span className="text-error">*</span>
          </label>

          <input
            id="banner-title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            required
            maxLength={100}
            disabled={saving || deleting}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
          />
        </div>

        {/* Eyebrow */}
        <div className="space-y-2">
          <label
            htmlFor="banner-eyebrow"
            className="text-sm font-medium text-foreground"
          >
            Eyebrow
          </label>

          <input
            id="banner-eyebrow"
            name="eyebrow"
            type="text"
            value={formData.eyebrow}
            onChange={handleChange}
            placeholder="For example: LIVE EXPERIENCES"
            disabled={saving || deleting}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
          />
        </div>

        {/* Subtitle */}
        <div className="space-y-2">
          <label
            htmlFor="banner-subtitle"
            className="text-sm font-medium text-foreground"
          >
            Subtitle
          </label>

          <textarea
            id="banner-subtitle"
            name="subtitle"
            value={formData.subtitle}
            onChange={handleChange}
            rows={3}
            placeholder="Enter a short banner description..."
            disabled={saving || deleting}
            className="w-full resize-y rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
          />
        </div>

        {/* CTA */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="banner-cta-label"
              className="text-sm font-medium text-foreground"
            >
              CTA Label
            </label>

            <input
              id="banner-cta-label"
              name="ctaLabel"
              type="text"
              value={formData.ctaLabel}
              onChange={handleChange}
              placeholder="Explore Events"
              disabled={saving || deleting}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="banner-cta-url"
              className="text-sm font-medium text-foreground"
            >
              CTA URL
            </label>

            <input
              id="banner-cta-url"
              name="ctaUrl"
              type="url"
              value={formData.ctaUrl}
              onChange={handleChange}
              placeholder="https://example.com/events"
              disabled={saving || deleting}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </div>
        </div>

        {/* Display order and status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="banner-display-order"
              className="text-sm font-medium text-foreground"
            >
              Display Order
            </label>

            <input
              id="banner-display-order"
              name="displayOrder"
              type="number"
              min="0"
              step="1"
              value={formData.displayOrder}
              onChange={handleChange}
              disabled={saving || deleting}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="banner-status"
              className="text-sm font-medium text-foreground"
            >
              Publication Status
            </label>

            <select
              id="banner-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={saving || deleting}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>

        {/* Save */}
        <div className="flex justify-end border-t border-border pt-5">
          <button
            type="submit"
            disabled={saving || deleting || !formData.title.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                {banner ? "Save Changes" : "Create Banner"}
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
