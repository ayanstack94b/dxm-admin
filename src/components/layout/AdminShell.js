"use client";

import AdminSidebar from "@/components/layout/AdminSidebar";
import MobileNavigation from "@/components/layout/MobileNavigation";
import AdminHeader from "@/components/layout/AdminHeader";



export default function AdminShell({ children }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="min-h-screen md:pl-64">
        {/* <AdminHeader /> */}

        <main className="px-4 py-6 pb-24 sm:px-6 lg:px-8 md:pb-6">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNavigation />
    </div>
  );
}
