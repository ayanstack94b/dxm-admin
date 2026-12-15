"use client";

import { CalendarDays, Route, Check } from "lucide-react";

const EVENT_TYPES = [
  {
    value: "gig",
    title: "Gig",
    description:
      "Create a single live music event with venue, date, lineup and ticketing details.",
    icon: CalendarDays,
  },
  {
    value: "tour",
    title: "Tour",
    description:
      "Create a multi-city tour with participating bands and individual tour stops.",
    icon: Route,
  },
];

export default function EventTypeSelector({
  value,
  onChange,
  disabled = false,
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Select Event Type
        </h2>

        <p className="mt-1 text-sm text-foreground-secondary">
          Choose the type of event you want to create.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {EVENT_TYPES.map((eventType) => {
          const Icon = eventType.icon;
          const isSelected = value === eventType.value;


          return (
            <button
              key={eventType.value}
              type="button"
              onClick={() => {
                if (!disabled) onChange?.(eventType.value);
              }}
              disabled={disabled}
              aria-pressed={isSelected}
              className={`relative flex min-h-40 flex-col items-start rounded-xl border p-5 text-left ${
                isSelected
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-surface hover:border-border-strong"
              } ${disabled ? "cursor-not-allowed opacity-70" : ""}`}
            >
              <div className="flex w-full items-center justify-between">
                <div
                  className={`flex size-11 items-center justify-center rounded-lg ${
                    isSelected
                      ? "bg-accent text-accent-foreground"
                      : "bg-surface-elevated text-foreground-secondary"
                  }`}
                >
                  <Icon size={21} />
                </div>

                {isSelected && (
                  <span className="flex size-6 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <Check size={14} />
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-base font-semibold text-foreground">
                {eventType.title}
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-foreground-secondary">
                {eventType.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
