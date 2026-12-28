"use client";
import { Languages, Moon, Sun } from "lucide-react";
import { setLang, setTheme, usePreferences } from "@/lib/preferences";
export default function Preferences() {
  const { lang, theme, tr } = usePreferences();
  const langLabel = lang === "id" ? "Switch to English" : "Ganti ke Indonesia";
  const themeLabel =
    theme === "light"
      ? tr("Mode gelap", "Dark mode")
      : tr("Mode terang", "Light mode");
  return (
    <div className="preferences">
      <button
        className="icon-button tooltip"
        aria-label={langLabel}
        data-tooltip={langLabel}
        onClick={() => setLang(lang === "id" ? "en" : "id")}
      >
        <Languages size={19} />
      </button>
      <button
        className="icon-button tooltip"
        aria-label={themeLabel}
        data-tooltip={themeLabel}
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      >
        {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
      </button>
    </div>
  );
}
