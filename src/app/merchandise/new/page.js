import Link from "next/link";
import AdminShell from "@/components/layout/AdminShell";
import { ArrowLeft, Construction } from "lucide-react";

export default function NewMerchandisePage() {
  return (
    <AdminShell>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-sm text-foreground-secondary transition-colors hover:text-accent"
          >
            <ArrowLeft size={16} />
            Back to Merchandise
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight">
            Add Merchandise
          </h1>

          {/* <p className="mt-1 text-sm text-foreground-secondary">
            Add a new product to the DXM India shop.
          </p> */}
        </div>

        {/* Under Construction */}
        <div className="flex min-h-[500px] flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-12 text-center">
          <div className="w-full max-w-md">
            <img
              src="/images/admin-shop-meme-croped.png"
              alt="DXM India shop meme"
              className="mx-auto max-h-[300px] w-auto rounded-xl object-contain"
            />
          </div>

          <h2 className="mt-5 py-8 text-6xl font-bold tracking-tight">
            তোদের  মুখে
          </h2>
          <h2 className="mt-2 text-6xl font-bold pb-5 tracking-tight">মুতি</h2>

          <div className="mt-8 inline-flex flex-col items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-foreground-secondary">
              <span className="size-2 rounded-full bg-yellow-500" />
              Under Construction
            </span>

            <Construction size={32} className="text-foreground-muted" />
          </div>
          
        </div>
      </div>
    </AdminShell>
  );
}
