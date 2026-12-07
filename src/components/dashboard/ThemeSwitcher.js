"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Palette, ChevronDown, Check } from "lucide-react";

const themes = [
  {
    id: "bloodbath",
    name: "দেবজিতের রক্ত",
    description: "Crimson Red",
    color: "#DC143C",
  },
  {
    id: "blue-balls",
    name: "Blue Balls",
    description: "Electric Blue",
    color: "#2878E8",
  },
  {
    id: "ganja-green",
    name: "Ganja Green",
    description: "Emerald Green",
    color: "#16A875",
  },
  {
    id: "daddy-issues",
    name: "Daddy Issues",
    description: "Antique Gold",
    color: "#C18A32",
  },
  {
    id: "pussy-metal",
    name: "Pussy Metal",
    description: "Hot Pink",
    color: "#FF1493",
  },
];

function getInitialTheme() {
  if (typeof window === "undefined") return "bloodbath";

  const savedTheme = localStorage.getItem("dxm-admin-theme");

  return themes.some((item) => item.id === savedTheme)
    ? savedTheme
    : "bloodbath";
}

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Apply and persist the selected theme.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("dxm-admin-theme", theme);
  }, [theme]);

  // Close dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function handleThemeChange(selectedTheme) {
    setTheme(selectedTheme);
    setIsOpen(false);
  }

  const selected = themes.find((item) => item.id === theme);

  return (
    <div ref={dropdownRef} className="relative">
      {/* Appearance Trigger */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.15 }}
        className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
          isOpen
            ? "border-accent bg-accent-soft text-foreground"
            : "border-border bg-surface text-foreground-secondary hover:border-accent hover:text-foreground"
        }`}
      >
        <Palette size={17} className="text-accent" />

        <span>Appearance</span>

        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="flex"
        >
          <ChevronDown size={15} />
        </motion.span>
      </motion.button>

      {/* Animated Theme Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{
              duration: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-border bg-surface p-3 shadow-2xl"
            role="menu"
          >
            <div className="mb-3 px-1">
              <h3 className="text-sm font-semibold text-foreground">
                Choose a theme
              </h3>

              <p className="mt-1 text-xs text-foreground-secondary">
                Customize your dashboard appearance.
              </p>
            </div>

            <div className="space-y-1">
              {themes.map((item, index) => {
                const isActive = theme === item.id;

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => handleThemeChange(item.id)}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.18,
                      delay: index * 0.025,
                    }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors duration-200 ${
                      isActive
                        ? "border-accent bg-accent-soft"
                        : "border-transparent hover:bg-surface-elevated"
                    }`}
                  >
                    <span
                      className="flex size-6 shrink-0 items-center justify-center rounded-md shadow-sm"
                      style={{ backgroundColor: item.color }}
                    >
                      {isActive && (
                        <Check size={15} color="#FFFFFF" strokeWidth={2.5} />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">
                        {item.name}
                      </span>

                      <span className="mt-0.5 block text-xs text-foreground-secondary">
                        {item.description}
                      </span>
                    </span>

                    {isActive && (
                      <Check size={18} className="shrink-0 text-foreground" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
