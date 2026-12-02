import {
  CalendarDays,
  Users,
  ShoppingBag,
  MessageSquare,
  TrendingUp,
} from "lucide-react";

const stats = [
  {
    label: "Total Events",
    value: "24",
    note: "Across all events",
    icon: CalendarDays,
  },
  {
    label: "Total Artists",
    value: "38",
    note: "Registered artists",
    icon: Users,
  },
  {
    label: "Merchandise",
    value: "16",
    note: "Active products",
    icon: ShoppingBag,
  },
  {
    label: "New Enquiries",
    value: "12",
    note: "Awaiting response",
    icon: MessageSquare,
  },
];

export default function OverviewStats() {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-surface p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-foreground-secondary">
                  {stat.label}
                </p>
                <p className="mt-3 text-3xl font-semibold tracking-tight">
                  {stat.value}
                </p>
              </div>

              <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-white">
                <Icon size={20} strokeWidth={1.8} color="white" />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-foreground-muted">
              <TrendingUp size={14} />
              <span>{stat.note}</span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
