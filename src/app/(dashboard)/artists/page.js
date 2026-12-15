"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  RefreshCw,
  Plus,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import Swal from "sweetalert2";

export default function ArtistsPage() {
  const [bands, setBands] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingBandId, setDeletingBandId] = useState(null);

  const handleDeleteBand = async (band) => {
    const result = await Swal.fire({
      title: "Delete Band?",
      text: `Are you sure you want to remove "${band.name}" from the Band Directory?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      background: "#151515",
      color: "#ffffff",
      confirmButtonColor: "#C2184B",
      cancelButtonColor: "#333333",
      customClass: {
        popup: "rounded-2xl",
        confirmButton: "rounded-lg px-5 py-2",
        cancelButton: "rounded-lg px-5 py-2",
      },
    });

    if (!result.isConfirmed) return;

    try {
      setDeletingBandId(band._id);
      setError("");

      await apiRequest(`/bands/${band._id}`, {
        method: "DELETE",
      });

      setBands((prevBands) =>
        prevBands.filter((item) => item._id !== band._id),
      );

      await Swal.fire({
        title: "Deleted!",
        text: `${band.name} has been removed from the directory.`,
        icon: "success",
        background: "#151515",
        color: "#ffffff",
        confirmButtonColor: "#C2184B",
      });
    } catch (error) {
      console.error("Failed to delete band:", error);

      Swal.fire({
        title: "Deletion Failed",
        text: error.message || "Something went wrong. Please try again.",
        icon: "error",
        background: "#151515",
        color: "#ffffff",
        confirmButtonColor: "#C2184B",
      });
    } finally {
      setDeletingBandId(null);
    }
  };

  const fetchBands = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/bands");
      setBands(response?.data || []);
    } catch (err) {
      setError(err.message || "Failed to load band directory.");
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
   const loadBands = async () => {
     try {
       const response = await apiRequest("/bands");
       setBands(response?.data || []);
     } catch (err) {
       setError(err.message || "Failed to load band directory.");
     } finally {
       setLoading(false);
     }
   };

   loadBands();
 }, []);

  const filteredBands = bands.filter((band) =>
    band.name?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Band Directory
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Manage bands available across DXM India events.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-foreground-secondary">Total Bands</p>
            <Users size={19} className="text-accent" />
          </div>
          <p className="mt-3 text-3xl font-semibold">{bands.length}</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-foreground-secondary">Search Results</p>
            <Search size={19} className="text-accent" />
          </div>
          <p className="mt-3 text-3xl font-semibold">{filteredBands.length}</p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">All Bands</h2>
            <p className="mt-1 text-xs text-foreground-secondary">
              Registered entries in the band directory.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1 sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search bands..."
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>

            <button
              type="button"
              onClick={fetchBands}
              disabled={loading}
              aria-label="Refresh band directory"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground-secondary hover:bg-surface-elevated disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {error && (
          <div className="m-4 rounded-lg border border-error/30 bg-error/10 p-4 text-sm text-error">
            {error}
            <button
              type="button"
              onClick={fetchBands}
              className="ml-2 font-medium underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wider text-foreground-muted">
              <tr>
                <th className="px-5 py-4 font-medium">Band</th>
                <th className="px-5 py-4 font-medium">Band Link</th>
                <th className="px-5 py-4 font-medium">Date Added</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-foreground-muted"
                  >
                    Loading band directory...
                  </td>
                </tr>
              ) : filteredBands.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-foreground-muted"
                  >
                    {bands.length === 0
                      ? "No bands found in the directory."
                      : "No bands match your search."}
                  </td>
                </tr>
              ) : (
                filteredBands.map((band) => (
                  <tr
                    key={band._id}
                    className="transition-colors hover:bg-background/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {band.logo?.url ? (
                          <img
                            src={band.logo.url}
                            alt=""
                            className="size-10 rounded-lg border border-border object-cover"
                          />
                        ) : (
                          <div className="flex size-10 items-center justify-center rounded-lg bg-background text-foreground-muted">
                            <Users size={18} />
                          </div>
                        )}

                        <span className="font-medium text-foreground">
                          {band.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <a
                        href={band.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-accent hover:underline"
                      >
                        Visit Link
                        <ExternalLink size={13} />
                      </a>
                    </td>

                    <td className="px-5 py-4 text-foreground-secondary">
                      {band.createdAt
                        ? new Date(band.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/artists/${band._id}`}
                          aria-label={`Edit ${band.name}`}
                          className="rounded-lg border border-border p-2 text-foreground-secondary hover:border-accent hover:text-accent"
                        >
                          <Pencil size={15} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDeleteBand(band)}
                          disabled={deletingBandId === band._id}
                          title={`Delete ${band.name}`}
                          aria-label={`Delete ${band.name}`}
                          className="rounded-lg border border-border p-2 text-red-500 transition-colors hover:border-red-500 hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-border px-5 py-3 text-xs text-foreground-muted">
          Showing {filteredBands.length} of {bands.length} bands
        </div>
      </section>
    </div>
  );
}
