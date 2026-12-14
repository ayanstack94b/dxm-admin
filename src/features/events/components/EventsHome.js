import Link from "next/link";
import {
  CalendarPlus,
  CalendarDays,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

const actions = [
  {
    title: "Create New Event",
    description:
      "Create a new gig or tour, add the lineup, configure ticketing and prepare it for publication.",
    href: "/events/new",
    action: "Create event",
    icon: CalendarPlus,
    label: "EVENT CREATION",
  },
  {
    title: "Manage Events",
    description:
      "Browse existing events, review event details and manage publication status and updates.",
    href: "/events/list",
    action: "Browse events",
    icon: CalendarDays,
    label: "EVENT MANAGEMENT",
  },
];

export default function EventsHome() {
  return (
    <main className="mx-auto w-full min-w-0 max-w-screen-2xl space-y-7 px-0 sm:space-y-9">
      {/* Header */}
      <header className="min-w-0 space-y-3">
        <div className="flex items-center gap-2">
          <span className="h-px w-5 shrink-0 bg-accent" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent sm:text-xs sm:tracking-[0.2em]">
            Event Operations
          </p>
        </div>

        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Events Management
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary sm:mt-3 sm:text-base">
            Create, organise and manage DXM India events from one place.
          </p>
        </div>
      </header>

      {/* Actions */}
      <section className="min-w-0 space-y-4 sm:space-y-5">
        <div className="flex min-w-0 items-center justify-between gap-3 border-b border-border pb-3 sm:pb-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground sm:text-base">
              Event workspace
            </h2>
            <p className="mt-1 text-xs text-foreground-muted sm:text-sm">
              Choose what you want to do.
            </p>
          </div>

          <span className="hidden shrink-0 rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-medium text-foreground-secondary sm:inline-flex sm:text-xs">
            DXM WORKSPACE
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-4 xl:grid-cols-2 xl:gap-5">
          {actions.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface p-4 transition-all duration-300 hover:border-accent-border hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:rounded-2xl sm:p-6 lg:p-7"
              >
                {/* Ambient accent */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-accent opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-[0.08]" />

                <div className="relative flex items-center justify-between gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent sm:size-12 sm:rounded-xl">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="shrink-0 text-foreground-muted transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
                  />
                </div>

                <div className="relative mt-5 min-w-0 sm:mt-7">
                  <p className="text-[9px] font-semibold tracking-[0.16em] text-accent sm:text-[10px] sm:tracking-[0.18em]">
                    {item.label}
                  </p>

                  <h3 className="mt-2 break-words text-lg font-semibold tracking-tight text-foreground sm:text-xl lg:text-2xl">
                    {item.title}
                  </h3>

                  <p className="mt-2 max-w-lg text-xs leading-5 text-foreground-secondary sm:mt-3 sm:text-sm sm:leading-6">
                    {item.description}
                  </p>
                </div>

                <div className="relative mt-5 flex items-center gap-2 text-xs font-semibold text-foreground transition-colors group-hover:text-accent sm:mt-7 sm:text-sm">
                  {item.action}
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
