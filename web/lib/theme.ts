// web/lib/theme.ts
export type Theme = "dark" | "light";
const STORAGE_KEY = "mentor-platform-theme";
export function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
}
// Sirf screen par apply karta hai (preview ke liye)
export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  }
// Browser mein save karta hai aur apply bhi karta hai
export function saveTheme(theme: Theme) {
  localStorage.setItem(STORAGE_KEY, theme);
  applyTheme(theme);
}