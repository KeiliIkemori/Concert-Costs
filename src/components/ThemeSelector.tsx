"use client";

import { DAISY_THEMES, useTheme } from "./ThemeProvider";

export function ThemeSelector({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <label className={`form-control w-full max-w-xs ${className}`}>
      <span className="label-text font-medium">Theme</span>
      <select
        className="select select-bordered select-sm w-full"
        value={theme}
        onChange={(e) => setTheme(e.target.value as typeof theme)}
        aria-label="Choose app theme"
      >
        {DAISY_THEMES.map((t) => (
          <option key={t} value={t}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </option>
        ))}
      </select>
    </label>
  );
}
