"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowUpRight, ShieldCheck } from "lucide-react";

import { apiRequest, setAuthToken } from "@/lib/api";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: {
          email: email.trim(),
          password,
        },
      });

      const token = response?.data?.token;

      if (!token) {
        throw new Error("Authentication token was not received.");
      }

      setAuthToken(token);
      router.replace("/");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full rounded-2xl border border-white/25 bg-white/[0.09] px-7 py-12 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:px-8 sm:py-14">
      <div className="mb-12 text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80">
          <ShieldCheck size={22} />
        </div>

        <h2 className="text-3xl font-semibold tracking-tight text-white">
          Login
        </h2>

        <p className="mt-3 text-sm text-white/45">
          Access your DXM India admin dashboard
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-9">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-xs font-medium text-white/60"
          >
            Email address
          </label>

          <input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
            className="w-full border-b border-white/25 bg-transparent px-0 py-3 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-white disabled:opacity-60"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="password"
              className="text-xs font-medium text-white/60"
            >
              Password
            </label>
          </div>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              className="w-full border-b border-white/25 bg-transparent px-0 py-3 pr-10 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-white disabled:opacity-60"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-0 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            
          </div>
          <Link
            href="/forgot-password"
            className="text-xs text-red-500 pt-15 transition-colors hover:text-white"
          >
            Forgot password?
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !email.trim() || !password}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/[0.12] px-5 py-4 text-sm font-semibold text-white transition-all hover:bg-white/[0.18] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Authenticating..." : "Sign in to dashboard"}
          {!loading && <ArrowUpRight size={18} />}
        </button>
      </form>

      <div className="mt-15 border-t border-white/10 pt-6">
        <p className="flex items-center justify-center gap-2 text-center text-[11px] text-white/40">
          <ShieldCheck size={14} />
          Restricted access · Authorized administrators only
        </p>
      </div>
    </div>
  );
}
