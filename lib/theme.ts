// Theme preference: "light", "dark" or "system" (default), saved in localStorage.
// The inline script in app/layout.tsx applies it before first paint; the
// helpers below change it at runtime and keep every control in sync.

export type ThemePref = "light" | "dark" | "system";
export type Theme = "light" | "dark";

export const THEME_KEY = "arbynex-theme";
const EVENT = "arbynex:theme";
const COLORS: Record<Theme, string> = { dark: "#0B0F19", light: "#FFFFFF" };

/** Internal tools stay dark: they use the legacy dark-only palette. */
const DARK_ONLY = /^\/(admin|demo)(\/|$)/;

/** Runs in <head> before paint. Keep it small, dependency-free and in sync with resolve() below. */
export const themeScript = `(function(){try{var d=document.documentElement,p=localStorage.getItem("${THEME_KEY}");if(p!=="light"&&p!=="dark")p="system";var t=p==="system"?(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):p;if(${DARK_ONLY}.test(location.pathname))t="dark";d.setAttribute("data-theme",t);d.style.colorScheme=t}catch(e){}})()`;

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function readPref(): ThemePref {
  try {
    const p = localStorage.getItem(THEME_KEY);
    return p === "light" || p === "dark" ? p : "system";
  } catch {
    return "system";
  }
}

export function resolve(pref: ThemePref): Theme {
  if (DARK_ONLY.test(window.location.pathname)) return "dark";
  return pref === "system" ? systemTheme() : pref;
}

export function currentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function paint(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", COLORS[theme]));
  // Controls re-read the theme after it is actually painted (view transitions paint later).
  window.dispatchEvent(new Event(EVENT));
}

/** Applies a theme without colour transitions firing mid-switch; cross-fades where supported. */
function apply(theme: Theme, animate: boolean) {
  if (theme === currentTheme()) return paint(theme);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (animate && !reduce && doc.startViewTransition) {
    doc.startViewTransition(() => paint(theme));
    return;
  }
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  paint(theme);
  // Force a style flush, then let transitions run again.
  void window.getComputedStyle(document.body).opacity;
  requestAnimationFrame(() => style.remove());
}

export function setPref(pref: ThemePref) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {
    /* private mode: the choice still applies for this page view */
  }
  apply(resolve(pref), true);
}

/**
 * Header toggle: switches to the other theme. If that matches the OS setting,
 * the preference goes back to "system" so the site keeps following the OS.
 */
export function toggleTheme() {
  const next: Theme = currentTheme() === "dark" ? "light" : "dark";
  setPref(next === systemTheme() ? "system" : next);
}

/** For useSyncExternalStore: fires on this tab's changes, other tabs and OS changes. */
export function subscribe(onChange: () => void): () => void {
  const mq = window.matchMedia("(prefers-color-scheme: light)");
  const onOs = () => {
    if (readPref() === "system") apply(resolve("system"), true);
    onChange();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key !== THEME_KEY && e.key !== null) return;
    apply(resolve(readPref()), false);
    onChange();
  };
  mq.addEventListener("change", onOs);
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, onChange);
  return () => {
    mq.removeEventListener("change", onOs);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, onChange);
  };
}

/** Snapshot string "pref:theme" so controls re-render when either changes. */
export function snapshot(): string {
  return `${readPref()}:${currentTheme()}`;
}
