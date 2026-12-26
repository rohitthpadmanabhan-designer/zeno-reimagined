export type ColorScheme = "light" | "dark";

const STORAGE_KEY = "gnw-color-scheme";

export function getStoredColorScheme(): ColorScheme {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return "dark";
}

export function applyColorScheme(scheme: ColorScheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", scheme === "dark");
  root.classList.toggle("light", scheme === "light");
  root.style.colorScheme = scheme;
}

export function persistColorScheme(scheme: ColorScheme): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, scheme);
  }
  applyColorScheme(scheme);
}
