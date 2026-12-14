"use client";

import { MapPin, Plus, Trash2, CalendarDays, Ticket } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none";

const labelClass = "block text-sm font-medium text-foreground";

const emptyStop = {
  city: "",
  eventName: "",
  date: "",
  ticketing: {
    platform: "none",
    customPlatformName: "",
    url: "",
  },
};

export default function TourStopsManager({
  value = [],
  onChange,
  errors = {},
}) {
  const updateStops = (stops) => {
    onChange?.(stops);
  };

  const addStop = () => {
    updateStops([
      ...value,
      { ...emptyStop, ticketing: { ...emptyStop.ticketing } },
    ]);
  };

  const updateStop = (index, field, nextValue) => {
    updateStops(
      value.map((stop, i) =>
        i === index ? { ...stop, [field]: nextValue } : stop,
      ),
    );
  };

  const updateTicketing = (index, field, nextValue) => {
    updateStops(
      value.map((stop, i) =>
        i === index
          ? {
              ...stop,
              ticketing: {
                ...stop.ticketing,
                [field]: nextValue,
              },
            }
          : stop,
      ),
    );
  };

  const removeStop = (index) => {
    updateStops(value.filter((_, i) => i !== index));
  };

  return (
    <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="accent-icon-soft flex size-10 shrink-0 items-center justify-center">
          <MapPin size={19} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-foreground">
            Tour Stops
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Add every city and event included in this tour.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={addStop}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-accent-border bg-accent-soft px-4 py-3 text-sm font-medium text-accent hover:bg-accent-soft"
      >
        <Plus size={17} />
        Add Tour Stop
      </button>

      {value.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-background px-4 py-8 text-center">
          <MapPin size={24} className="mx-auto text-foreground-muted" />
          <p className="mt-3 text-sm font-medium text-foreground">
            No tour stops added
          </p>
          <p className="mt-1 text-xs text-foreground-secondary">
            Add the cities where this tour will take place.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {value.map((stop, index) => {
            const ticketing = stop.ticketing || {};

            return (
              <div
                key={index}
                className="space-y-4 rounded-lg border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-md bg-surface-elevated text-xs font-semibold text-foreground-secondary">
                      {index + 1}
                    </span>

                    <h3 className="text-sm font-semibold text-foreground">
                      Tour Stop {index + 1}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeStop(index)}
                    aria-label={`Remove tour stop ${index + 1}`}
                    className="rounded-md p-2 text-foreground-muted hover:bg-error/10 hover:text-error"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>
                    City <span className="text-error">*</span>
                  </label>

                  <input
                    type="text"
                    value={stop.city || ""}
                    onChange={(event) =>
                      updateStop(index, "city", event.target.value)
                    }
                    placeholder="e.g. Kolkata"
                    className={inputClass}
                  />

                  {errors[`stops.${index}.city`] && (
                    <p className="text-xs text-error">
                      {errors[`stops.${index}.city`]}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>
                    Event Name <span className="text-error">*</span>
                  </label>

                  <input
                    type="text"
                    value={stop.eventName || ""}
                    onChange={(event) =>
                      updateStop(index, "eventName", event.target.value)
                    }
                    placeholder="e.g. Underground Butcher Fest"
                    className={inputClass}
                  />

                  {errors[`stops.${index}.eventName`] && (
                    <p className="text-xs text-error">
                      {errors[`stops.${index}.eventName`]}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={14} />
                      Date <span className="text-error">*</span>
                    </span>
                  </label>

                  <input
                    type="date"
                    value={stop.date || ""}
                    onChange={(event) =>
                      updateStop(index, "date", event.target.value)
                    }
                    className={inputClass}
                  />

                  {errors[`stops.${index}.date`] && (
                    <p className="text-xs text-error">
                      {errors[`stops.${index}.date`]}
                    </p>
                  )}
                </div>

                <div className="border-t border-border pt-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Ticket size={15} className="text-accent" />
                    <h4 className="text-sm font-medium text-foreground">
                      Stop Ticketing
                    </h4>
                    <span className="text-xs text-foreground-muted">
                      Optional
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className={labelClass}>Ticketing Platform</label>

                      <select
                        value={ticketing.platform || "none"}
                        onChange={(event) =>
                          updateTicketing(index, "platform", event.target.value)
                        }
                        className={inputClass}
                      >
                        <option value="none">No ticketing platform</option>
                        <option value="bookmyshow">BookMyShow</option>
                        <option value="insider">District / Insider</option>
                        <option value="skillbox">SkillBox</option>
                        <option value="paytm">Paytm</option>
                        <option value="custom">Other platform</option>
                      </select>
                    </div>

                    {ticketing.platform === "custom" && (
                      <div className="space-y-2">
                        <label className={labelClass}>
                          Custom Platform Name
                        </label>

                        <input
                          type="text"
                          value={ticketing.customPlatformName || ""}
                          onChange={(event) =>
                            updateTicketing(
                              index,
                              "customPlatformName",
                              event.target.value,
                            )
                          }
                          placeholder="Enter platform name"
                          className={inputClass}
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className={labelClass}>Ticket URL</label>

                      <input
                        type="url"
                        value={ticketing.url || ""}
                        onChange={(event) =>
                          updateTicketing(index, "url", event.target.value)
                        }
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
