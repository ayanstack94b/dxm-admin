import { Disc3 } from "lucide-react";

export default function AdminLoader() {
  return (
    <div className="fixed inset-0 z-[100] flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
      {/* Loading Icon */}
      <div className="relative flex items-center justify-center">
        <div className="absolute size-20 animate-ping rounded-full bg-accent/10" />

        <div className="relative flex size-16 items-center justify-center rounded-2xl border border-border bg-surface">
          <Disc3
            size={34}
            strokeWidth={1.6}
            className="animate-spin text-accent"
          />
        </div>
      </div>

      {/* Loading Text */}
      <div className="mt-6 text-center">
        <h2 className="text-sm font-semibold tracking-[0.2em]">DXM INDIA</h2>

        <p className="mt-2 text-xs text-foreground-secondary">
          Loading Admin Dashboard...
        </p>
      </div>

      {/* Loading Indicator */}
      <div className="mt-6 h-1 w-32 overflow-hidden rounded-full bg-surface-elevated">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-accent" />
      </div>
    </div>
  );
}
