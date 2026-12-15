import Link from "next/link";
import {
  CalendarPlus,
  UserPlus,
  PackagePlus,
  ArrowUpRight,
} from "lucide-react";

const actions = [
  {
    label: "Create Event",
    description: "Add a new event",
    href: "/events/new",
    icon: CalendarPlus,
  },
  {
    label: "Label & Touring Roster",
    description: "Add an artist to the Label & Touring Roster",
    href: "/artists/new",
    icon: UserPlus,
  },
  {
    label: "Add Merchandise",
    description: "Add a new product",
    href: "/merchandise/new",
    icon: PackagePlus,
  },
];

export default function QuickActions() {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Quick Actions</h2>
        <p className="mt-1 text-sm text-foreground-secondary">
          Common tasks to manage DXM India.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.label}
              href={action.href}
              className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/50 hover:bg-surface-elevated"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-white">
                  <Icon size={20} strokeWidth={1.8} color="white" />
                </div>

                <div>
                  <h3 className="text-sm font-medium">{action.label}</h3>
                  <p className="mt-1 text-xs text-foreground-secondary">
                    {action.description}
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={17}
                className="text-foreground-muted transition-colors group-hover:text-accent"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
