"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { themeCopy as c } from "@/content/site";
import { setPref, snapshot, subscribe, toggleTheme, type ThemePref } from "@/lib/theme";

/** null on the server and during hydration, so markup always matches. */
function useThemeState(): { pref: ThemePref; theme: "light" | "dark" } | null {
  const snap = useSyncExternalStore(subscribe, snapshot, () => null);
  if (!snap) return null;
  const [pref, theme] = snap.split(":") as [ThemePref, "light" | "dark"];
  return { pref, theme };
}

/**
 * Header button. Shows a moon in dark mode and a sun in light mode; pressing it
 * switches to the other theme. Icons are picked by CSS from data-theme, so the
 * right one shows before hydration with no flash.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const state = useThemeState();
  const label = !state ? c.generic : state.theme === "dark" ? c.toLight : c.toDark;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-line text-fg transition-colors duration-150 hover:border-line-strong ${className}`}
    >
      <Moon size={20} strokeWidth={1.5} aria-hidden className="theme-icon-dark" />
      <Sun size={20} strokeWidth={1.5} aria-hidden className="theme-icon-light" />
    </button>
  );
}

const OPTIONS: { value: ThemePref; Icon: typeof Sun }[] = [
  { value: "light", Icon: Sun },
  { value: "dark", Icon: Moon },
  { value: "system", Icon: Monitor },
];

/** Footer control with all three choices, including System (follow the device). */
export function ThemeSelect() {
  const state = useThemeState();
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="sr-only">{c.group}</legend>
      <div className="inline-flex rounded-full border border-line p-1">
        {OPTIONS.map(({ value, Icon }) => {
          const checked = state?.pref === value;
          return (
            <label
              key={value}
              className={`flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                checked ? "bg-graphite text-fg" : "text-slate hover:text-fg"
              }`}
            >
              <input
                type="radio"
                name="theme"
                value={value}
                checked={checked}
                onChange={() => setPref(value)}
                className="sr-only"
              />
              <Icon size={16} strokeWidth={1.5} aria-hidden />
              {c.options[value]}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
