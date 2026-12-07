"use client";

import { useRouter } from "next/navigation";
import { Bell, Search, LogOut } from "lucide-react";

import { clearAuthToken } from "@/lib/api";

export default function AdminHeader() {
  const router = useRouter();

  function handleLogout() {
    clearAuthToken();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Mobile Brand */}
      <div className="flex items-center gap-2 md:hidden">
        <div className="flex size-9 items-center justify-center rounded-lg bg-accent">
          <span className="text-sm font-bold text-white">D</span>
        </div>
        <span className="text-sm font-bold tracking-wider">DXM INDIA</span>
      </div>

      {/* Search */}
      <div className="hidden w-full max-w-md items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 md:flex">
        <Search size={17} className="text-foreground-muted" />
        <input
          type="search"
          placeholder="Search dashboard..."
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-foreground-muted"
        />
        <span className="rounded border border-border px-1.5 py-0.5 text-xs text-foreground-muted">
          /
        </span>
      </div>

      {/* Actions */}
      <div className="ml-auto flex items-center gap-3">
        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex size-10 items-center justify-center rounded-lg text-foreground-secondary transition-colors hover:bg-surface hover:text-foreground"
        >
          <Bell size={19} strokeWidth={1.8} />
        </button>

        <div className="hidden h-8 w-px bg-border sm:block" />

        {/* Administrator profile */}
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
            DX
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium">Administrator</p>
            <p className="text-xs text-foreground-secondary">DXM India</p>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          title="Logout"
          className="flex size-10 items-center justify-center rounded-lg text-foreground-secondary transition-colors hover:bg-red-500/10 hover:text-red-500"
        >
          <LogOut size={19} strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
}
