import {
  CalendarDays,
  UserPlus,
  ShoppingBag,
  MessageSquare,
  Clock,
} from "lucide-react";

const activities = [
  {
    id: 1,
    title: "New event created",
    description: "Kolkata Underground Fest",
    time: "2 hours ago",
    icon: CalendarDays,
  },
  {
    id: 2,
    title: "Artist profile added",
    description: "New artist profile submitted",
    time: "5 hours ago",
    icon: UserPlus,
  },
  {
    id: 3,
    title: "Merchandise updated",
    description: "Product information changed",
    time: "Yesterday",
    icon: ShoppingBag,
  },
  {
    id: 4,
    title: "New enquiry received",
    description: "A new contact enquiry was submitted",
    time: "Yesterday",
    icon: MessageSquare,
  },
];

export default function RecentActivity() {
  return (
    <section className="rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-base font-semibold">Recent Activity</h2>
          <p className="mt-1 text-xs text-foreground-secondary">
            Latest updates across the platform.
          </p>
        </div>

        <Clock size={18} className="text-foreground-muted" />
      </div>

      <div className="divide-y divide-border">
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <div
              key={activity.id}
              className="flex items-center gap-4 px-5 py-4"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Icon size={19} strokeWidth={1.8} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{activity.title}</p>
                <p className="mt-1 truncate text-xs text-foreground-secondary">
                  {activity.description}
                </p>
              </div>

              <span className="shrink-0 text-xs text-foreground-muted">
                {activity.time}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
