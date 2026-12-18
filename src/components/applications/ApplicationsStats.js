"use client";

import { AlertCircle, CheckCircle2, Clock3, FileText } from "lucide-react";

function StatCard({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-foreground-secondary">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          <p className="mt-1 text-[11px] text-foreground-secondary">
            {description}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface-elevated p-2.5 text-accent">
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

export default function ApplicationsStats({
  pageStats,
  applicationCount,
  totalRecords,
}) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground-secondary">
          Current page overview
        </h2>

        <span className="text-[10px] text-foreground-secondary">
          {applicationCount} of {totalRecords} total records
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="New"
          value={pageStats.new}
          icon={FileText}
          description="Awaiting review on this page"
        />

        <StatCard
          label="Reviewing"
          value={pageStats.reviewing}
          icon={Clock3}
          description="Currently under evaluation"
        />

        <StatCard
          label="Replied"
          value={pageStats.replied}
          icon={CheckCircle2}
          description="Manual email response sent"
        />

        <StatCard
          label="Overdue"
          value={pageStats.overdue}
          icon={AlertCircle}
          description="Past initial response deadline"
        />
      </div>
    </div>
  );
}
