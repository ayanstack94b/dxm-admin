"use client";

import { useState } from "react";
import { Users, Plus, Trash2, Music2, ExternalLink } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none";

export default function TourForm({ value = [], onChange, error }) {
  const [newBandName, setNewBandName] = useState("");

  const updateBands = (bands) => {
    onChange?.(bands);
  };

  const addBand = () => {
    const bandName = newBandName.trim();

    if (!bandName) return;

    updateBands([
      ...value,
      {
        bandName,
        linkUrl: "",
      },
    ]);

    setNewBandName("");
  };

  const updateBand = (index, field, nextValue) => {
    updateBands(
      value.map((band, i) =>
        i === index ? { ...band, [field]: nextValue } : band,
      ),
    );
  };

  const removeBand = (index) => {
    updateBands(value.filter((_, i) => i !== index));
  };

  return (
    <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="accent-icon-soft flex size-10 shrink-0 items-center justify-center">
          <Users size={19} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-foreground">
            Participating Bands
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Add the bands participating in this tour.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={newBandName}
          onChange={(event) => setNewBandName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addBand();
            }
          }}
          placeholder="Enter band name"
          className={`${inputClass} flex-1`}
        />

        <button
          type="button"
          onClick={addBand}
          disabled={!newBandName.trim()}
          className="accent-button flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          Add Band
        </button>
      </div>

      {value.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-background px-4 py-8 text-center">
          <Music2 size={24} className="mx-auto text-foreground-muted" />

          <p className="mt-3 text-sm font-medium text-foreground">
            No participating bands yet
          </p>

          <p className="mt-1 text-xs text-foreground-secondary">
            Add the bands that are part of this tour.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {value.map((band, index) => (
            <div
              key={index}
              className="space-y-3 rounded-lg border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-surface-elevated text-foreground-secondary">
                    <Music2 size={16} />
                  </span>

                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {band.bandName}
                    </p>
                    <p className="text-xs text-foreground-muted">
                      Band {index + 1}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeBand(index)}
                  aria-label={`Remove ${band.bandName}`}
                  className="rounded-md p-2 text-foreground-muted hover:bg-error/10 hover:text-error"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <ExternalLink size={14} />
                  Band Link
                  <span className="text-xs font-normal text-foreground-muted">
                    Optional
                  </span>
                </label>

                <input
                  type="url"
                  value={band.linkUrl || ""}
                  onChange={(event) =>
                    updateBand(index, "linkUrl", event.target.value)
                  }
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-error">{error}</p>}

      <p className="text-xs text-foreground-muted">
        You can add multiple bands and remove them before submitting the tour.
      </p>
    </section>
  );
}
