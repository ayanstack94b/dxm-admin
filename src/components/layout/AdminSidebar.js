"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ShoppingBag,
  FileText,
  MessageSquare,
  Settings,
  Disc3,
} from "lucide-react";

const navigation = [
  { name: "Overview", href: "/", icon: LayoutDashboard },
  { name: "Events", href: "/events", icon: CalendarDays },
  { name: "Artists", href: "/artists", icon: Users },
  { name: "Merchandise", href: "/merchandise", icon: ShoppingBag },
  { name: "Applications", href: "/applications", icon: FileText },
  { name: "Enquiries", href: "/enquiries", icon: MessageSquare },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-sidebar md:flex">
      {/* Brand */}
      <div className="flex h-20 items-center gap-3 border-b border-border px-6">
        <div className="flex size-10 items-center justify-center rounded-lg bg-accent">
          <Disc3 size={23} className="text-white" />
        </div>

        <div>
          <h2 className="text-sm font-bold tracking-wider">DXM INDIA</h2>
          <p className="text-xs text-foreground-secondary">Admin Portal</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
          Management
        </p>

        {navigation.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-accent-soft font-medium text-accent"
                  : "text-foreground-secondary hover:bg-surface hover:text-foreground"
              }`}
            >
              <item.icon size={19} strokeWidth={1.8} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="border-t border-border p-3">
        <Link
          href="/settings"
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
            pathname === "/settings"
              ? "bg-accent-soft font-medium text-accent"
              : "text-foreground-secondary hover:bg-surface hover:text-foreground"
          }`}
        >
          <Settings size={19} strokeWidth={1.8} />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}
