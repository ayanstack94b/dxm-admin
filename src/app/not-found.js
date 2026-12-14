import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center text-foreground">
      <img
        src="/gif/error-meme.gif"
        alt="404 error meme"
        className="mx-auto mb-2 h-40 w-auto object-contain rounded-full"
      />

      <h1 className="mt-6 text-6xl font-bold tracking-tight">404</h1>

      <h2 className="mt-3 text-xl font-semibold">Page Not Found</h2>

      <p className="mt-2 max-w-sm text-sm text-foreground-secondary">
        The page you're looking for doesn't exist or may have been moved.
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
      >
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>
    </div>
  );
}
