"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, ExternalLink, Users, Loader2 } from "lucide-react";

import { apiRequest } from "@/lib/api";

export default function EditArtistPage() {
  const params = useParams();
  const router = useRouter();
  const bandId = params.id;

  const [formData, setFormData] = useState({
    name: "",
    linkUrl: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch existing band details
  useEffect(() => {
    if (!bandId) return;

    const fetchBand = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(`/bands/${bandId}`);
        const band = response?.data;

        if (!band) {
          throw new Error("Band details could not be found.");
        }

        setFormData({
          name: band.name || "",
          linkUrl: band.linkUrl || "",
        });
      } catch (err) {
        setError(err.message || "Failed to load band details.");
      } finally {
        setLoading(false);
      }
    };

    fetchBand();
  }, [bandId]);

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Update band
  const handleSubmit = async (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const linkUrl = formData.linkUrl.trim();

    if (!name) {
      setError("Band name is required.");
      return;
    }

    if (linkUrl) {
      try {
        const parsedUrl = new URL(linkUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error();
        }
      } catch {
        setError("Please enter a valid HTTP or HTTPS URL.");
        return;
      }
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await apiRequest(`/bands/${bandId}`, {
        method: "PATCH",
        body: JSON.stringify({
          name,
          linkUrl,
        }),
      });

      setSuccess("Band details updated successfully.");

      setTimeout(() => {
        router.push("/artists");
      }, 1000);
    } catch (err) {
      setError(err.message || "Failed to update band details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-foreground-secondary">
          <Loader2 size={20} className="animate-spin" />
          Loading band details...
        </div>
      </div>
    );
  }

  if (error && !formData.name) {
    return (
      <div className="space-y-5">
        <Link
          href="/artists"
          className="inline-flex items-center gap-2 text-sm text-foreground-secondary transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Band Directory
        </Link>

        <div className="rounded-xl border border-error/30 bg-error/10 p-5 text-sm text-error">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Page Header */}
      <div className="space-y-4">
        <Link
          href="/artists"
          className="inline-flex items-center gap-2 text-sm text-foreground-secondary transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Band Directory
        </Link>

        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-surface">
              <Users size={21} className="text-accent" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Edit Band
              </h1>
              <p className="mt-1 text-sm text-foreground-secondary">
                Update the band&apos;s directory information.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-7"
      >
        <div>
          <h2 className="font-semibold">Band Information</h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Update the band name and its external visit link.
          </p>
        </div>

        {/* Band Name */}
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            Band Name <span className="text-error">*</span>
          </label>

          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter band name"
            required
            maxLength={100}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground-muted focus:border-accent"
          />
        </div>

        {/* Band Link */}
        <div className="space-y-2">
          <label
            htmlFor="linkUrl"
            className="text-sm font-medium text-foreground"
          >
            Band Visit Link
          </label>

          <div className="relative">
            <input
              id="linkUrl"
              name="linkUrl"
              type="url"
              value={formData.linkUrl}
              onChange={handleChange}
              placeholder="https://www.instagram.com/yourband"
              className="w-full rounded-lg border border-border bg-background px-4 py-3 pr-11 text-sm text-foreground outline-none transition-colors placeholder:text-foreground-muted focus:border-accent"
            />

            <ExternalLink
              size={17}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-foreground-muted"
            />
          </div>

          <p className="text-xs text-foreground-muted">
            Add an Instagram, Facebook, website or any other valid HTTP/HTTPS
            link.
          </p>
        </div>

        {/* Feedback */}
        {error && (
          <div className="rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
            {success}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Link
            href="/artists"
            className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground-secondary transition-colors hover:bg-background"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving || !formData.name.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
