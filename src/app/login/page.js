"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Eye, EyeOff, ArrowUpRight, ShieldCheck } from "lucide-react";

import { apiRequest, setAuthToken } from "@/lib/api";

const particles = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 17) % 100}%`,
  duration: 5 + (i % 5),
  delay: (i % 6) * 0.4,
}));

function AnimatedVisual() {
  return (
    <div className="relative flex aspect-square w-full max-w-[570px] items-center justify-center">
      {/* Ambient glow */}
      <motion.div
        animate={{ opacity: [0.15, 0.35, 0.15], scale: [0.9, 1.1, 0.9] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute h-3/4 w-3/4 rounded-full bg-red-700/20 blur-[90px]"
      />

      {/* Floating particles */}
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          initial={{ opacity: 0, y: 0 }}
          animate={{
            opacity: [0.1, 0.8, 0.1],
            y: [-12, 12, -12],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute h-1 w-1 rounded-full bg-red-400"
          style={{
            left: particle.left,
            top: particle.top,
          }}
        />
      ))}

      {/* Outer rotating ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
        className="absolute h-[92%] w-[92%] rounded-full border border-red-800/40"
      >
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-red-500 shadow-[0_0_18px_#DC143C]" />
      </motion.div>

      {/* Middle rotating ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
        className="absolute h-[72%] w-[72%] rounded-full border border-dashed border-red-600/40"
      >
        <span className="absolute bottom-5 right-8 h-2.5 w-2.5 rounded-full bg-red-500 shadow-[0_0_20px_#DC143C]" />
      </motion.div>

      {/* Inner ring */}
      <motion.div
        animate={{ scale: [1, 1.06, 1], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute h-[48%] w-[48%] rounded-full border border-red-500/40"
      />

      {/* Central core */}
      <motion.div
        animate={{
          scale: [1, 1.04, 1],
          boxShadow: [
            "0 0 35px rgba(220,20,60,0.12)",
            "0 0 75px rgba(220,20,60,0.3)",
            "0 0 35px rgba(220,20,60,0.12)",
          ],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex h-36 w-36 items-center justify-center rounded-[32px] border border-red-500/40 bg-[#1b080d] sm:h-44 sm:w-44"
      >
        <span className="text-6xl font-black tracking-tighter text-white sm:text-7xl">
          D<span className="text-[#DC143C]">X</span>M
        </span>

        <span className="absolute -bottom-7 text-[9px] font-semibold tracking-[0.4em] text-red-400/70">
          INDIA
        </span>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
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
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.15fr_0.85fr]">
      {/* LEFT PANEL */}
      <section className="relative flex min-h-[360px] flex-col justify-between overflow-hidden border-b border-border bg-[#0d080a] px-7 py-8 sm:px-12 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-14 lg:py-12">
        <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-red-950/30 blur-[120px]" />

        <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-red-900/20 blur-[120px]" />

        {/* Brand */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DC143C] text-xl font-black text-white">
            D
          </div>

          <div>
            <p className="text-sm font-bold tracking-[0.2em] text-white">
              DXM INDIA
            </p>

            <p className="mt-1 text-[10px] tracking-[0.18em] text-white/40">
              UNDERGROUND MUSIC CULTURE
            </p>
          </div>
        </motion.div>

        {/* Animated visual */}
        <div className="relative z-10 mx-auto flex w-full max-w-[650px] flex-1 items-center justify-center py-8">
          <AnimatedVisual />
        </div>

        {/* Bottom content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 max-w-xl"
        >
          <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#DC143C]">
            BEYOND THE ORDINARY
          </p>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Built for the
            <span className="block text-white/40">underground.</span>
          </h1>

          <p className="mt-5 max-w-md text-sm leading-7 text-white/45">
            One space to manage events, artists and everything happening across
            the DXM India ecosystem.
          </p>

          <div className="mt-10 flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/30">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC143C]" />
            DXM INDIA ADMINISTRATION SYSTEM
          </div>
        </motion.div>
      </section>

      {/* RIGHT PANEL */}
      <section className="flex min-h-[600px] items-center justify-center px-6 py-14 sm:px-12 lg:min-h-screen lg:px-16">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="w-full max-w-[420px]"
        >
          {/* Heading */}
          <div className="mb-12">
            <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl border border-accent-border bg-accent-soft text-accent">
              <ShieldCheck size={23} />
            </div>

            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-accent">
              ADMINISTRATOR ACCESS
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back.
            </h2>

            <p className="mt-3 text-sm leading-6 text-foreground-secondary">
              Sign in to access your DXM India administration dashboard.
            </p>
          </div>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="Enter your admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-border bg-surface px-4 py-3.5 text-sm text-foreground placeholder:text-foreground-muted outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-border bg-surface px-4 py-3.5 pr-12 text-sm text-foreground placeholder:text-foreground-muted outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-foreground-muted hover:text-foreground"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="accent-button flex w-full items-center justify-center gap-3 rounded-xl px-5 py-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Authenticating..." : "Sign in to dashboard"}

              {!loading && <ArrowUpRight size={18} />}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-10 border-t border-border pt-6">
            <p className="flex items-center justify-center gap-2 text-xs text-foreground-muted">
              <ShieldCheck size={14} />
              Restricted access · Authorized administrators only
            </p>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
