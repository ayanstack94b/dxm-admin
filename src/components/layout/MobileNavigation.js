"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut } from "lucide-react";
import { clearAuthToken } from "@/lib/api";
import { mainNavigation, mobileNavigation } from "@/config/navigation";

export default function MobileNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  function handleLogout() {
    setIsMoreOpen(false);
    clearAuthToken();
    router.replace("/login");
  }

  const isActive = (href) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  const hasActiveRoute = mainNavigation.some((item) => isActive(item.href));

  return (
    <>
      {/* Backdrop */}
      {isMoreOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setIsMoreOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-sidebar/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        {/* More Menu */}
        {isMoreOpen && (
          <div className="absolute bottom-full right-3 mb-3 w-[min(320px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h3 className="text-sm font-semibold">Dashboard Navigation</h3>

              <button
                type="button"
                onClick={() => setIsMoreOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-foreground-muted hover:bg-surface-elevated hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3">
              {mainNavigation.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMoreOpen(false)}
                    className={`flex items-center gap-2 rounded-xl border p-3 transition-colors ${
                      active
                        ? "border-accent/30 bg-accent/10 text-accent"
                        : "border-transparent text-foreground-secondary hover:bg-surface-elevated hover:text-foreground"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span className="min-w-0 truncate text-xs font-medium">
                      {item.name}
                    </span>
                  </Link>
                );
              })}
            </div>
            {/* Logout */}
            <div className="border-t border-border p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
              >
                <LogOut size={18} strokeWidth={1.8} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {mobileNavigation.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-3 text-[10px] transition-colors ${
                  active
                    ? "text-accent"
                    : "text-foreground-muted hover:text-foreground"
                }`}
              >
                <Icon size={20} strokeWidth={1.8} />
                <span>{item.name}</span>
              </Link>
            );
          })}

          {/* More Button */}
          <button
            type="button"
            onClick={() => setIsMoreOpen((prev) => !prev)}
            aria-label="More navigation options"
            aria-expanded={isMoreOpen}
            className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-3 text-[10px] transition-colors ${
              isMoreOpen ||
              (hasActiveRoute &&
                !mobileNavigation.some((item) => isActive(item.href)))
                ? "text-accent"
                : "text-foreground-muted hover:text-foreground"
            }`}
          >
            {isMoreOpen ? (
              <X size={20} strokeWidth={1.8} />
            ) : (
              <Menu size={20} strokeWidth={1.8} />
            )}
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
