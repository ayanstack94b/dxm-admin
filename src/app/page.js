import AdminShell from "@/components/layout/AdminShell";
import OverviewStats from "@/components/dashboard/OverviewStats";
import QuickActions from "@/components/dashboard/QuickActions";
import RecentActivity from "@/components/dashboard/RecentActivity";

export default function Home() {
  return (
    <AdminShell>
      <div className="space-y-8">
        {/* Page Heading */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Welcome to DXM India administration.
          </p>
        </div>

        {/* Dashboard Sections */}
        <OverviewStats />
        <QuickActions />
        <RecentActivity />
      </div>
    </AdminShell>
  );
}
