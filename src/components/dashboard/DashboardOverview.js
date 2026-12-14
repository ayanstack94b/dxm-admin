"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/api";
import OverviewStats from "./OverviewStats";
import UpcomingEvents from "./UpcomingEvents";
import RecentApplications from "./RecentApplications";


export default function DashboardOverview() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const fetchDashboardData = useCallback(async (signal) => {
    try {
      const response = await apiRequest("/dashboard/overview", {
        signal,
      });

      if (!response?.success || !response?.data) {
        throw new Error("Unable to load dashboard data.");
      }

      setDashboardData(response.data);
    } catch (err) {
      if (err.name === "AbortError") return;

      setError(err.message || "Failed to load dashboard data.");
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      fetchDashboardData(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [fetchDashboardData, retryCount]);

  if (loading && !dashboardData) {
    return (
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-xl border border-border bg-surface"
          />
        ))}
      </section>
    );
  }

  if (error && !dashboardData) {
    return (
      <section className="rounded-xl border border-border bg-surface p-6">
        <p className="text-sm font-medium">Unable to load dashboard</p>

        <p className="mt-2 text-sm text-foreground-secondary">{error}</p>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError("");
            setRetryCount((count) => count + 1);
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </section>
    );
  }

 return (
   <div className="space-y-6">
     <OverviewStats stats={dashboardData?.stats} />

     <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
       <UpcomingEvents events={dashboardData?.upcomingEvents || []} />

       <RecentApplications
         applications={dashboardData?.recentApplications || []}
       />
     </div>
   </div>
 );
}
