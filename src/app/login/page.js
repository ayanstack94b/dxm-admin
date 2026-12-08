"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import LoginForm from "@/components/auth/LoginForm";
import { getAuthToken } from "@/lib/api";

// ======================================================
// ANIMATED BACKGROUND PARTICLES
// ======================================================

const particles = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 17) % 100}%`,
  duration: 5 + (i % 5),
  delay: (i % 6) * 0.4,
}));

// ======================================================
// ANIMATED DXM VISUAL
// ======================================================

function AnimatedVisual() {
  return (
    <div className="relative flex aspect-square w-full max-w-[520px] items-center justify-center">
      {/* Ambient glow */}
      <motion.div
        animate={{
          opacity: [0.15, 0.35, 0.15],
          scale: [0.9, 1.1, 0.9],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute h-3/4 w-3/4 rounded-full bg-red-700/20 blur-[100px]"
      />

      {/* Floating particles */}
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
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
        transition={{
          duration: 45,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute h-[92%] w-[92%] rounded-full border border-red-800/40"
      >
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-red-500 shadow-[0_0_18px_#DC143C]" />
      </motion.div>

      {/* Middle rotating ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{
          duration: 32,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute h-[72%] w-[72%] rounded-full border border-dashed border-red-600/40"
      >
        <span className="absolute bottom-5 right-8 h-2.5 w-2.5 rounded-full bg-red-500 shadow-[0_0_20px_#DC143C]" />
      </motion.div>

      {/* Inner animated ring */}
      <motion.div
        animate={{
          scale: [1, 1.06, 1],
          opacity: [0.4, 0.8, 0.4],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute h-[48%] w-[48%] rounded-full border border-red-500/40"
      />

      {/* DXM central core */}
      <motion.div
        animate={{
          scale: [1, 1.04, 1],
          boxShadow: [
            "0 0 35px rgba(220,20,60,0.12)",
            "0 0 75px rgba(220,20,60,0.3)",
            "0 0 35px rgba(220,20,60,0.12)",
          ],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative flex h-32 w-32 items-center justify-center rounded-[28px] border border-red-500/40 bg-[#1b080d] sm:h-40 sm:w-40"
      >
        <span className="text-6xl font-black tracking-tighter text-white sm:text-3xl">
          D<span className="text-[#DC143C]">X</span>M
        </span>

        <span className="absolute -bottom-7 text-[9px] font-semibold tracking-[0.4em] text-red-400/70">
          INDIA
        </span>
      </motion.div>
    </div>
  );
}

// ======================================================
// LOGIN PAGE
// ======================================================


export default function LoginPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = getAuthToken();

    if (token) {
      router.replace("/");
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808]">
        <p className="text-sm text-white/50">
          Checking authentication...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#080808] lg:grid lg:grid-cols-[1.1fr_0.9fr]">
      {/* ==================================================
          LEFT SIDE — ANIMATION AND BRANDING
      ================================================== */}

      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0d080a] px-7 py-8 sm:px-12 lg:px-14 lg:py-12">
        {/* Background glows */}
        <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-red-950/30 blur-[120px]" />

        <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-red-900/20 blur-[120px]" />

        {/* Brand header */}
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
        <div className="relative z-10 mx-auto flex w-full max-w-[650px] flex-1 items-center justify-center py-10">
          <AnimatedVisual />
        </div>

        {/* Bottom branding */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 max-w-xl"
        >
          <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#DC143C]">
            BEYOND THE ORDINARY
          </p>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl xl:text-5xl">
            Built for the
            <span className="block text-white/40">underground.</span>
          </h1>

          <p className="mt-15 max-w-md text-sm leading-7 text-white/45">
            One space to manage events, artists and everything happening across
            the DXM India ecosystem.
          </p>

          <div className="mt-8 flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/30">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC143C]" />
            DXM INDIA ADMINISTRATION SYSTEM
          </div>
        </motion.div>
      </section>

      {/* ==================================================
          RIGHT SIDE — LOGIN FORM
      ================================================== */}

      <section className="absolute inset-0 z-20 flex min-h-screen items-center justify-center bg-black/25 px-5 py-8 backdrop-blur-[5px] lg:relative lg:inset-auto lg:min-h-screen lg:bg-[#090909] lg:px-12 lg:py-12 lg:backdrop-blur-10">
        {/* Subtle background glow */}
        <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-red-950/15 blur-[130px]" />

        {/* Login form */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative z-50 w-full max-w-[390px]"
        >
          <LoginForm />
        </motion.div>
      </section>
    </main>
  );
}
