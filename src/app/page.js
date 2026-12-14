import AdminShell from "@/components/layout/AdminShell";
import QuickActions from "@/components/dashboard/QuickActions";
import ThemeSwitcher from "@/components/dashboard/ThemeSwitcher";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

export default function Home() {
  return (
    <AdminShell>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Dashboard Overview
            </h1>
            <p className="mt-1 text-sm text-foreground-secondary">
              Welcome to DXM India administration.
            </p>
          </div>

          <ThemeSwitcher />
        </div>

        <DashboardOverview />

        <QuickActions />
      </div>
    </AdminShell>
  );
}
