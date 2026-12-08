"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (isLoading) return;

    setMessage("");
    setMessageType("");

    if (!token) {
      setMessage("Invalid or missing password reset link.");
      setMessageType("error");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    setIsLoading(true);

    try {
      await apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token,
          newPassword,
          confirmPassword,
        }),
      });

      setIsSuccess(true);
      setMessage("Your password has been reset successfully.");
      setMessageType("success");

      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setMessage(
        error.message || "Unable to reset password. Please try again.",
      );
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080808] px-4 py-10 sm:px-6">
      {/* Background ambient glows */}

      <div className="pointer-events-none absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-red-950/25 blur-[130px] sm:h-[450px] sm:w-[450px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[400px] w-[400px] rounded-full bg-red-900/20 blur-[130px] sm:h-[450px] sm:w-[450px]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-950/10 blur-[110px]" />

      {/* Reset password card */}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[410px]"
      >
        <div className="rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.16] via-white/[0.09] to-white/[0.05] px-6 py-10 shadow-[0_20px_80px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:px-9 sm:py-12">
          {/* Icon */}

          <div className="mb-7 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/[0.07] text-white/80">
              {isSuccess ? (
                <CheckCircle2 size={25} />
              ) : (
                <ShieldCheck size={25} />
              )}
            </div>
          </div>

          {/* Heading */}

          <div className="mb-9 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {isSuccess ? "Password Updated" : "Reset Password"}
            </h1>

            <p className="mx-auto mt-4 max-w-[290px] text-sm leading-6 text-white/50">
              {isSuccess
                ? "Your administrator password has been changed. You can now sign in with your new password."
                : "Create a new secure password for your DXM administrator account."}
            </p>
          </div>

          {/* Missing token */}

          {!token && !isSuccess && (
            <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-4 text-sm leading-6 text-red-300">
              This password reset link is invalid or missing its token. Please
              request a new reset link.
            </div>
          )}

          {/* Reset form */}

          {!isSuccess && token && (
            <form onSubmit={handleSubmit} className="space-y-7">
              {/* New password */}

              <div>
                <label
                  htmlFor="newPassword"
                  className="mb-3 block text-xs font-medium tracking-wide text-white/60"
                >
                  New password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-0 top-1/2 -translate-y-1/2 text-white/35"
                  />

                  <input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setMessage("");
                    }}
                    required
                    minLength={8}
                    disabled={isLoading}
                    className="w-full border-b border-white/25 bg-transparent py-3 pl-7 pr-10 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-white disabled:opacity-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                <p className="mt-2 text-[11px] text-white/35">
                  Minimum 8 characters.
                </p>
              </div>

              {/* Confirm password */}

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-3 block text-xs font-medium tracking-wide text-white/60"
                >
                  Confirm new password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-0 top-1/2 -translate-y-1/2 text-white/35"
                  />

                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setMessage("");
                    }}
                    required
                    disabled={isLoading}
                    className="w-full border-b border-white/25 bg-transparent py-3 pl-7 pr-10 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-white disabled:opacity-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {/* Status message */}

              {message && (
                <div
                  role="alert"
                  aria-live="polite"
                  className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-xs leading-5 ${
                    messageType === "success"
                      ? "border-green-500/20 bg-green-500/10 text-green-300"
                      : "border-red-500/20 bg-red-500/10 text-red-300"
                  }`}
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {message}
                </div>
              )}

              {/* Submit button */}

              <button
                type="submit"
                disabled={isLoading || !newPassword || !confirmPassword}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/[0.12] px-5 py-4 text-sm font-semibold text-white transition-all duration-300 hover:border-white/30 hover:bg-white/[0.18] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isLoading ? "Updating password..." : "Reset password"}

                {!isLoading && <ArrowRight size={17} />}
              </button>
            </form>
          )}

          {/* Success state */}

          {isSuccess && (
            <div className="space-y-5">
              <div className="rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-4 text-center text-sm leading-6 text-green-300">
                <CheckCircle2 size={20} className="mx-auto mb-2" />
                Password successfully updated.
              </div>

              <button
                type="button"
                onClick={() => router.replace("/login")}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/[0.12] px-5 py-4 text-sm font-semibold text-white transition-all duration-300 hover:border-white/30 hover:bg-white/[0.18]"
              >
                Continue to Login
                <ArrowRight size={17} />
              </button>
            </div>
          )}

          {/* Back to login */}

          {!isSuccess && (
            <div className="mt-9 border-t border-white/10 pt-7">
              <Link
                href="/login"
                className="flex items-center justify-center gap-2 text-sm text-white/55 transition-colors hover:text-white"
              >
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}

        <p className="mt-7 text-center text-[10px] tracking-[0.18em] text-white/30">
          DXM INDIA ADMINISTRATION SYSTEM
        </p>
      </motion.div>
    </main>
  );
}
