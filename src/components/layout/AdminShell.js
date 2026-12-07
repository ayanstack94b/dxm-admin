"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import AdminSidebar from "@/components/layout/AdminSidebar";
import MobileNavigation from "@/components/layout/MobileNavigation";
import { getAuthToken } from "@/lib/api";

export default function AdminShell({ children }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/login");
      return;
    }

    const timeout = requestAnimationFrame(() => {
      setChecking(false);
    });

    return () => cancelAnimationFrame(timeout);
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-foreground-secondary">
          Checking authentication...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AdminSidebar />

      <div className="min-h-screen md:pl-64">
        <main className="px-4 py-6 pb-24 sm:px-6 lg:px-8 md:pb-6">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
}
