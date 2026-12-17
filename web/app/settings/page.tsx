// web/app/settings/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { applyTheme, getStoredTheme, saveTheme, type Theme } from "@/lib/theme";
const OPTIONS: { value: Theme; label: string; description: string }[] = [
  {
    value: "dark",
    label: "Dark",
    description: "Low light mein aankhon ke liye aaram",
  },
  {
    value: "light",
    label: "Light",
     description: "Bright aur clean look",
  },
];
export default function SettingsPage() {
  const router = useRouter();
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    setTheme(getStoredTheme());
  }, []);
  // Card par click: sirf preview dikhega, save nahi hoga
  function choose(value: Theme) {
    setTheme(value);
    applyTheme(value);
  }
  // Cancel: pehle wala saved theme wapas lagao
  function cancel() {
    applyTheme(getStoredTheme());
    router.push("/profile");
  }
  // Save: theme permanent karo aur profile par jao
  function save() {
    saveTheme(theme);
    router.push("/profile");
  }
  return (
    <main className="page">
      <div className="container">
        <header className="topbar">
          <div>
            <h1 className="title">Settings</h1>
            <p className="muted">Apni app ki appearance chuniye</p>
          </div>
        </header>
        <section className="card">
          <h2 className="section-title">Appearance</h2>
          <div className="theme-grid">
            {OPTIONS.map((o) => (
              <button
                key={o.value}
                type="button"
                className={`theme-card ${theme === o.value ? "selected" : ""}`}
                onClick={() => choose(o.value)}
              >
                <div className={`theme-preview preview-${o.value}`}>
                  <div className="preview-bar" />
                  <div className="preview-body">
                    <div className="preview-line" />
                    <div className="preview-line short" />
                    <div className="preview-block" />
                  </div>
                </div>
                <div className="theme-meta">
                  <span className="theme-name">{o.label}</span>
                  <span className="muted">{o.description}</span>
                </div>
              </button>
            ))}
          </div>
          <div className="row settings-actions">
            <button className="btn btn-ghost" onClick={cancel}>
              Cancel
            </button>
            <button className="btn" onClick={save}>
              Save changes
            </button>
             </div>
        </section>
      </div>
    </main>
  );
}