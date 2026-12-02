"use client";

import { useState } from "react";
import { Palette, ChevronDown } from "lucide-react";

const themes = [
  { id: "bloodbath", name: "Bloodbath", color: "#DC143C" },
  { id: "blue-balls", name: "Blue Balls", color: "#2878E8" },
  { id: "ganja-green", name: "Ganja Green", color: "#16A875" },
  { id: "daddy-issues", name: "Daddy Issues", color: "#C18A32" },
  { id: "pussy-metal", name: "Pussy Metal", color: "#FF1493" },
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

  function handleThemeChange(event) {
    const selectedTheme = event.target.value;

    setTheme(selectedTheme);
    document.documentElement.dataset.theme = selectedTheme;
    localStorage.setItem("dxm-admin-theme", selectedTheme);
  }

  const selected = themes.find((item) => item.id === theme);

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2">
      <Palette size={19} className="text-foreground-secondary" />

      <div className="min-w-0">
        <p className="text-xs text-foreground-muted">Appearance</p>

        <div className="relative mt-0.5 flex items-center gap-2">
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: selected.color }}
          />

          <select
            value={theme}
            onChange={handleThemeChange}
            aria-label="Choose dashboard theme"
            className="cursor-pointer appearance-none bg-transparent pr-5 text-sm font-medium text-foreground outline-none"
          >
            {themes.map((item) => (
              <option
                key={item.id}
                value={item.id}
                className="bg-surface text-foreground"
              >
                {item.name}
              </option>
            ))}
          </select>

          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-0 text-foreground-muted"
          />
        </div>
      </div>
    </div>
  );
}
