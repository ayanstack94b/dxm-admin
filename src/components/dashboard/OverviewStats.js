import { CalendarDays, Clock3, Users, ClipboardList } from "lucide-react";



const statConfig = [
  {
    key: "totalEvents",
    label: "Total Events",
    note: "Across all event statuses",
    icon: CalendarDays,
  },
  {
    key: "upcomingEvents",
    label: "Upcoming Events",
    note: "Published future events",
    icon: Clock3,
  },
  {
    key: "bandsInDirectory",
    label: "Bands in Directory",
    note: "Available in band directory",
    icon: Users,
  },
  {
    key: "pendingApplications",
    label: "Pending Applications",
    note: "New and reviewing",
    icon: ClipboardList,
  },
];

export default function OverviewStats({ stats = {} }) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statConfig.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.key}
            className="rounded-xl border border-border bg-surface p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-foreground-secondary">
                  {stat.label}
                </p>

                <p className="mt-3 text-3xl font-semibold tracking-tight">
                  {stats[stat.key] ?? "—"}
                </p>
              </div>

              <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-white">
                <Icon size={20} strokeWidth={1.8} color="white" />
              </div>
            </div>

            <div className="mt-4 text-xs text-foreground-muted">
              {stat.note}
            </div>
          </div>
        );
      })}
    </section>
  );
}
