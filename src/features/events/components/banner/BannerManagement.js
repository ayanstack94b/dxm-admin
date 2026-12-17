"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Loader2,
  RefreshCw,
  LoaderCircle,
  Images,
  CheckCircle2,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import BannerUploader from "./BannerUploader";

const INITIAL_FORM = {
  title: "",
  eyebrow: "",
  subtitle: "",
};

async function requestBanners(category = "events") {
  const response = await apiRequest(`/banners/admin?category=${category}`);

  return response?.banners || [];
}

export default function BannerManagement() {
  const [banners, setBanners] = useState([]);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("events");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Initial banner loading
useEffect(() => {
  let cancelled = false;

  setLoading(true);
  setBanners([]);
  setError("");

  async function initialize() {
    try {
      const data = await requestBanners(selectedCategory);

      if (!cancelled) {
        setBanners(data);
      }
    } catch (err) {
      if (!cancelled) {
        setError(err.message || "Failed to load banners.");
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  initialize();

  return () => {
    cancelled = true;
  };
}, [selectedCategory]);

  const handleRefresh = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const data = await requestBanners(selectedCategory);
      setBanners(data);

      setSuccess("Banners refreshed successfully.");
    } catch (err) {
      setError(err.message || "Failed to refresh banners.");
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  const handleAddNew = () => {
    setEditingBanner(null);
    setFormData(INITIAL_FORM);
    setSelectedFile(null);
    setError("");
    setSuccess("");
    setIsFormOpen(true);
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);

    setFormData({
      title: banner.title || "",
      eyebrow: banner.eyebrow || "",
      subtitle: banner.subtitle || "",
    });

    setSelectedFile(null);
    setError("");
    setSuccess("");
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setEditingBanner(null);
    setFormData(INITIAL_FORM);
    setSelectedFile(null);
    setError("");
    setIsFormOpen(false);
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

    if (!selectedFile && !editingBanner?.image?.url) {
      setError("Please upload a banner image.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let image = editingBanner?.image;

      // Upload a new image if one was selected.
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
        category: selectedCategory,
        title: formData.title.trim(),
        eyebrow: formData.eyebrow.trim(),
        subtitle: formData.subtitle.trim(),
        image,

        // Preserve existing backend fields without exposing
        // controls for them in the interface.
        ctaLabel: editingBanner?.ctaLabel || "",
        ctaUrl: editingBanner?.ctaUrl || "",
        displayOrder:
          editingBanner?.displayOrder ??
          Math.max(
            0,
            ...banners.map((item) => Number(item.displayOrder) || 0),
          ) + 1,
        status: editingBanner?.status || "published",
      };

      if (editingBanner?._id) {
        await apiRequest(`/banners/admin/${editingBanner._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/banners/admin", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      const updatedBanners = await requestBanners(selectedCategory);

      updatedBanners.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      );

      setBanners(updatedBanners);

      setEditingBanner(null);
      setFormData(INITIAL_FORM);
      setSelectedFile(null);
      setIsFormOpen(false);

      setSuccess(
        editingBanner
          ? "Banner updated successfully."
          : "New banner added successfully.",
      );
    } catch (err) {
      setError(err.message || "Failed to save the banner.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (banner) => {
    const confirmed = window.confirm(
      `Permanently delete "${banner.title}" and its Cloudinary image? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(banner._id);
      setError("");
      setSuccess("");

      await apiRequest(`/banners/admin/${banner._id}`, {
        method: "DELETE",
      });

      setBanners((previous) =>
        previous.filter((item) => item._id !== banner._id),
      );

      if (editingBanner?._id === banner._id) {
        handleCancel();
      }

      setSuccess("Banner deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete the banner.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-px w-5 bg-accent" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
              Website Content
            </p>
          </div>

          <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {selectedCategory === "events"
              ? "Event Banners"
              : "Gallery Banners"}
          </h2>

          <p className="mt-1 text-sm text-foreground-secondary">
            {selectedCategory === "events"
              ? "Add, edit and manage banners displayed on the public Events page."
              : "Add, edit and manage banners displayed on the Gallery page."}
          </p>

          <div className="mt-4 inline-flex rounded-lg border border-border bg-background p-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("events");
                handleCancel();
              }}
              className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === "events"
                  ? "bg-accent text-white"
                  : "text-foreground-secondary hover:text-foreground"
              }`}
            >
              Event Banners
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCategory("gallery");
                handleCancel();
              }}
              className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === "gallery"
                  ? "bg-accent text-white"
                  : "text-foreground-secondary hover:text-foreground"
              }`}
            >
              Gallery Banners
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              console.log("REFRESH BUTTON CLICKED");
              alert("Refresh button clicked");
              handleRefresh();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated"
          >
            {loading ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw size={16} />
                Refresh
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleAddNew}
            disabled={saving || Boolean(deletingId)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Plus size={15} />
            Add New Banner
          </button>
        </div>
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
          className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 size={17} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Banner List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">
            {selectedCategory === "events"
              ? "Existing Event Banners"
              : "Existing Gallery Banners"}
          </h3>

          <span className="text-xs text-foreground-muted">
            {banners.length} {banners.length === 1 ? "banner" : "banners"}
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-foreground-secondary">
            <Loader2 size={19} className="animate-spin" />
            Loading banners...
          </div>
        ) : banners.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-5 py-12 text-center">
            <Images size={30} className="text-foreground-muted" />

            <h4 className="mt-3 text-sm font-semibold text-foreground">
              No banners yet
            </h4>

            <p className="mt-1 text-xs text-foreground-secondary">
              Add your first banner to get started.
            </p>

            <button
              type="button"
              onClick={handleAddNew}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              <Plus size={14} />
              Add New Banner
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {banners.map((banner) => (
              <article
                key={banner._id}
                className="overflow-hidden rounded-xl border border-border bg-surface"
              >
                {banner.image?.url ? (
                  <img
                    src={banner.image.url}
                    alt={banner.title || `${selectedCategory} banner`}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-background text-foreground-muted">
                    <Images size={30} />
                  </div>
                )}

                <div className="space-y-3 p-4">
                  <div>
                    {banner.eyebrow && (
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                        {banner.eyebrow}
                      </p>
                    )}

                    <h4 className="mt-1 font-semibold text-foreground">
                      {banner.title}
                    </h4>

                    {banner.subtitle && (
                      <p className="mt-1 line-clamp-2 text-xs text-foreground-secondary">
                        {banner.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(banner)}
                      disabled={saving || Boolean(deletingId)}
                      className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:opacity-50"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(banner)}
                      disabled={saving || Boolean(deletingId)}
                      className="inline-flex items-center gap-2 rounded-lg border border-error/30 px-3 py-2 text-xs font-medium text-error transition-colors hover:bg-error/10 disabled:opacity-50"
                    >
                      {deletingId === banner._id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-xl border border-border bg-surface p-4 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-foreground">
                {editingBanner ? "Edit Banner" : "Add New Banner"}
              </h3>

              <p className="mt-1 text-xs text-foreground-secondary">
                Upload an image and enter the banner content.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              aria-label="Close banner editor"
              className="rounded-lg p-2 text-foreground-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
            >
              <X size={18} />
            </button>
          </div>

          <BannerUploader
            currentImage={editingBanner?.image}
            selectedFile={selectedFile}
            onFileChange={handleFileChange}
            disabled={saving}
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
              maxLength={100}
              disabled={saving}
              placeholder="Enter banner title"
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </div>

          {/* Eyebrow */}
          <div className="space-y-2">
            <label
              htmlFor="banner-eyebrow"
              className="text-sm font-medium text-foreground"
            >
              Small Heading (Optional)
            </label>

            <input
              id="banner-eyebrow"
              name="eyebrow"
              type="text"
              value={formData.eyebrow}
              onChange={handleChange}
              placeholder="e.g. UPCOMING EVENTS"
              disabled={saving}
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
              disabled={saving}
              className="w-full resize-y rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </div>

          {/* Form Actions */}
          <div className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-5 sm:flex-row">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="rounded-lg border border-border px-5 py-3 text-sm font-medium text-foreground-secondary transition-colors hover:bg-surface-elevated disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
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
                  {editingBanner ? "Save Changes" : "Add to Banner"}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
