"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/lib/api";


export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setMessage("");

    try {
      await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      setMessage(
        "If an account exists with this email, a password reset link will be sent.",
      );
    } catch (error) {
      setMessage(
        error.message || "Unable to process your request. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080808] px-5 py-10">
      {/* Background ambient glows */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-red-950/25 blur-[140px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-red-900/20 blur-[140px]" />

      {/* Subtle background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-950/10 blur-[120px]" />

      {/* Recovery card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[390px]"
      >
        <div className="rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.16] via-white/[0.09] to-white/[0.05] px-7 py-12 shadow-[0_20px_80px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:px-9 sm:py-14">
          {/* Icon */}
          <div className="mb-7 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/[0.07] text-white/80">
              <ShieldCheck size={25} />
            </div>
          </div>

          {/* Heading */}
          <div className="mb-10 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Forgot Password?
            </h1>

            <p className="mx-auto mt-4 max-w-[280px] text-sm leading-6 text-white/50">
              No worries. Enter your registered administrator email address to
              begin recovering your account.
            </p>
          </div>

          {/* Recovery form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Email field */}
            <div>
              <label
                htmlFor="email"
                className="mb-3 block text-xs font-medium tracking-wide text-white/60"
              >
                Email address
              </label>

              <div className="relative">
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage("");
                  }}
                  required
                  className="w-full border-b border-white/25 bg-transparent px-0 py-3 pr-9 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-white"
                />

                <Mail
                  size={17}
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-white/35"
                />
              </div>
            </div>

            {/* Status message */}
            {message && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg border border-white/10 bg-white/[0.06] px-4 py-3 text-xs leading-5 text-white/70"
              >
                {message}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={!email.trim() || isLoading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/[0.12] px-5 py-4 text-sm font-semibold text-white transition-all duration-300 hover:border-white/30 hover:bg-white/[0.18] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLoading ? "Sending reset link..." : "Send reset link"}

              {!isLoading && <ArrowRight size={17} />}
            </button>
          </form>

          {/* Back to login */}
          <div className="mt-10 border-t border-white/10 pt-7">
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 text-sm text-white/55 transition-colors hover:text-white"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-7 text-center text-[10px] tracking-[0.18em] text-white/30">
          DXM INDIA ADMINISTRATION SYSTEM
        </p>
      </motion.div>
    </main>
  );
}
