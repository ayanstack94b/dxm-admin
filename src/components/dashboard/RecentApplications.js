import { ClipboardList, Clock3 } from "lucide-react";

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatApplicationType(type) {
  const labels = {
    demo_submission: "Demo Submission",
    touring_booking: "Touring Inquiry",
  };

  return labels[type] || "Application";
}

function formatStatus(status) {
  const labels = {
    new: "New",
    reviewing: "Reviewing",
    approved: "Approved",
    rejected: "Rejected",
  };

  return labels[status] || status;
}

export default function RecentApplications({ applications = [] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-base font-semibold">Recent Applications</h2>
          <p className="mt-1 text-xs text-foreground-secondary">
            Latest band submissions and touring inquiries.
          </p>
        </div>

        <ClipboardList size={19} className="text-foreground-muted" />
      </div>

      {applications.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <ClipboardList size={28} className="mx-auto text-foreground-muted" />

          <p className="mt-3 text-sm font-medium">No applications yet</p>

          <p className="mt-1 text-xs text-foreground-secondary">
            New band applications will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {applications.map((application) => (
            <div
              key={application._id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">
                  {application.bandName || "Unnamed Band"}
                </h3>

                <p className="mt-1 text-xs text-foreground-secondary">
                  {formatApplicationType(application.applicationType)}
                  {" · "}
                  {[application.city, application.country]
                    .filter(Boolean)
                    .join(", ") || "Location unavailable"}
                </p>

                <div className="mt-2 flex items-center gap-1.5 text-xs text-foreground-muted">
                  <Clock3 size={13} />
                  {formatDate(application.createdAt)}
                </div>
              </div>

              <span className="w-fit rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                {formatStatus(application.status)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
