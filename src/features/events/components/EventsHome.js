import Link from "next/link";
import { CalendarPlus, CalendarDays, ArrowRight } from "lucide-react";

export default function EventsHome() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Events Management</h1>
        <p className="mt-2 text-sm text-foreground-secondary">
          Create, organise and manage DXM India events.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Link
          href="/events/new"
          className="group rounded-xl border border-border bg-surface p-6 transition-colors hover:border-accent"
        >
          <CalendarPlus size={28} className="mb-5 text-accent" />

          <h2 className="text-lg font-semibold">Create New Event</h2>

          <p className="mt-2 text-sm text-foreground-secondary">
            Create a new gig or tour and manage its details.
          </p>

          <div className="mt-6 flex items-center gap-2 text-sm font-medium text-accent">
            Create Event
            <ArrowRight size={16} />
          </div>
        </Link>

        <Link
          href="/events/list"
          className="group rounded-xl border border-border bg-surface p-6 transition-colors hover:border-accent"
        >
          <CalendarDays size={28} className="mb-5 text-accent" />

          <h2 className="text-lg font-semibold">Manage Events</h2>

          <p className="mt-2 text-sm text-foreground-secondary">
            View existing events and manage their status and details.
          </p>

          <div className="mt-6 flex items-center gap-2 text-sm font-medium text-accent">
            View Events
            <ArrowRight size={16} />
          </div>
        </Link>
      </div>
    </div>
  );
}
