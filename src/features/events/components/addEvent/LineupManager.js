"use client";

import { useState } from "react";
import {
  Music2,
  Plus,
  Trash2,
  Clock,
  ListMusic,
  ExternalLink,
} from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none";

const emptyEntry = {
  type: "band",
  name: "",
  linkUrl: "",
  description: "",
  startTime: "",
  endTime: "",
};

export default function LineupManager({ value = [], onChange, error }) {
  const [entryType, setEntryType] = useState("band");

  const updateEntries = (entries) => {
    onChange?.(entries);
  };

  const addEntry = () => {
    updateEntries([
      ...value,
      {
        ...emptyEntry,
        type: entryType,
      },
    ]);
  };

  const updateEntry = (index, field, nextValue) => {
    updateEntries(
      value.map((entry, i) =>
        i === index ? { ...entry, [field]: nextValue } : entry,
      ),
    );
  };

  const removeEntry = (index) => {
    updateEntries(value.filter((_, i) => i !== index));
  };

  return (
    <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="accent-icon-soft flex size-10 shrink-0 items-center justify-center">
          <ListMusic size={19} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-foreground">
            Event Programme
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Add performing bands and other activities in event order.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setEntryType("band")}
          aria-pressed={entryType === "band"}
          className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${
            entryType === "band"
              ? "border-accent bg-accent-soft text-accent"
              : "border-border bg-background text-foreground-secondary"
          }`}
        >
          <Music2 size={16} />
          Add Band
        </button>

        <button
          type="button"
          onClick={() => setEntryType("activity")}
          aria-pressed={entryType === "activity"}
          className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${
            entryType === "activity"
              ? "border-accent bg-accent-soft text-accent"
              : "border-border bg-background text-foreground-secondary"
          }`}
        >
          <Clock size={16} />
          Add Activity
        </button>
      </div>

      <button
        type="button"
        onClick={addEntry}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-accent-border bg-accent-soft px-4 py-3 text-sm font-medium text-accent hover:bg-accent-soft"
      >
        <Plus size={17} />
        Add {entryType === "band" ? "Band" : "Activity"}
      </button>

      {value.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-background px-4 py-8 text-center">
          <Music2 size={24} className="mx-auto text-foreground-muted" />
          <p className="mt-3 text-sm font-medium text-foreground">
            No programme entries yet
          </p>
          <p className="mt-1 text-xs text-foreground-secondary">
            Add bands or activities to build the event programme.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {value.map((entry, index) => (
            <div
              key={index}
              className="space-y-4 rounded-lg border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-md bg-surface-elevated text-xs font-semibold text-foreground-secondary">
                    {index + 1}
                  </span>

                  <span className="text-sm font-semibold text-foreground">
                    {entry.type === "band" ? "Band" : "Activity"}
                  </span>

                  <span className="rounded-full bg-surface-elevated px-2 py-1 text-xs text-foreground-secondary">
                    {entry.type}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => removeEntry(index)}
                  aria-label={`Remove programme entry ${index + 1}`}
                  className="rounded-md p-2 text-foreground-muted hover:bg-error/10 hover:text-error"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  {entry.type === "band" ? "Band Name" : "Activity Name"}
                  <span className="ml-1 text-error">*</span>
                </label>

                <input
                  type="text"
                  value={entry.name || ""}
                  onChange={(event) =>
                    updateEntry(index, "name", event.target.value)
                  }
                  placeholder={
                    entry.type === "band"
                      ? "e.g. Disquietude Vengeance"
                      : "e.g. Doors Open"
                  }
                  className={inputClass}
                />
              </div>

              {entry.type === "band" ? (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <ExternalLink size={14} />
                    Band Link
                  </label>

                  <input
                    type="url"
                    value={entry.linkUrl || ""}
                    onChange={(event) =>
                      updateEntry(index, "linkUrl", event.target.value)
                    }
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">
                      Description
                    </label>

                    <textarea
                      rows={2}
                      value={entry.description || ""}
                      onChange={(event) =>
                        updateEntry(index, "description", event.target.value)
                      }
                      placeholder="Optional activity details..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-foreground">
                        Start Time
                      </label>

                      <input
                        type="text"
                        value={entry.startTime || ""}
                        onChange={(event) =>
                          updateEntry(index, "startTime", event.target.value)
                        }
                        placeholder="07:00 PM"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-foreground">
                        End Time
                      </label>

                      <input
                        type="text"
                        value={entry.endTime || ""}
                        onChange={(event) =>
                          updateEntry(index, "endTime", event.target.value)
                        }
                        placeholder="07:30 PM"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-error">{error}</p>}

      <p className="text-xs text-foreground-muted">
        Entries will appear in the order shown above. You can remove an entry
        using the delete icon.
      </p>
    </section>
  );
}
