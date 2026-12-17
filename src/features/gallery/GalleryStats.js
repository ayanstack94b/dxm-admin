"use client";

import { Images, CalendarDays, ImagePlus, MapPin } from "lucide-react";

const STAT_CONFIG = [
  {
    key: "totalPhotos",
    label: "Total Photographs",
    icon: Images,
    description: "All gallery photographs",
  },
  {
    key: "eventLinked",
    label: "Event-linked",
    icon: CalendarDays,
    description: "Associated with events",
  },
  {
    key: "standalone",
    label: "Standalone",
    icon: ImagePlus,
    description: "Independent photographs",
  },
  {
    key: "eventsRepresented",
    label: "Events Represented",
    icon: MapPin,
    description: "Events with photographs",
  },
];

export default function GalleryStats({ stats = {}, loading = false }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {STAT_CONFIG.map((stat) => {
        const Icon = stat.icon;
        const value = stats[stat.key];

        return (
          <article
            key={stat.key}
            className="rounded-xl border border-border bg-surface p-5 transition-colors hover:bg-surface-elevated"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground-secondary">
                  {stat.label}
                </p>

                <div className="mt-3">
                  {loading ? (
                    <div className="h-8 w-16 animate-pulse rounded-md bg-surface-elevated" />
                  ) : (
                    <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                      {value ?? "—"}
                    </p>
                  )}
                </div>

                <p className="mt-2 text-[11px] text-foreground-muted">
                  {stat.description}
                </p>
              </div>

              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-accent">
                <Icon size={19} strokeWidth={1.8} />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
