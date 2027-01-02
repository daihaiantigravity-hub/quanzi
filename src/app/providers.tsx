import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { KonstaProvider } from "konsta/react";
import { AppLoading } from "../components/ui/AppLoading";
import {
  usePreferencesStore,
  type AccentPreset,
  type BgPreset,
} from "../core/preferences/preferencesStore";
import { useWritingDemoStore } from "../features/writing/stores/writingDemo.store";

const BG_HEX: Record<
  BgPreset,
  { bg: string; surface: string; muted: string; border: string }
> = {
  rice: {
    bg: "#F7F3E8",
    surface: "#FBF8F1",
    muted: "#EAE4D6",
    border: "#D5CFC0",
  },
  white: {
    bg: "#FFFFFF",
    surface: "#FFFFFF",
    muted: "#F3F3F1",
    border: "#DFDFDC",
  },
  cream: {
    bg: "#FBF8F1",
    surface: "#FFFDF8",
    muted: "#EFEAE0",
    border: "#DAD3C5",
  },
  bamboo: {
    bg: "#EDF1E8",
    surface: "#F4F7F0",
    muted: "#DFE6D8",
    border: "#C7D1BE",
  },
};

const ACCENT_HEX: Record<AccentPreset, string> = {
  ink: "#111111",
  indigo: "#1F3A5F",
  bamboo: "#26382B",
  vermilion: "#9E2A2B",
};

export function AppProviders({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const [prefersDark, setPrefersDark] = useState(() =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const locale = usePreferencesStore((s) => s.locale);
  const scriptSystem = usePreferencesStore((s) => s.scriptSystem);
  const setDemoLocale = useWritingDemoStore((s) => s.setLocale);
  const setDemoScript = useWritingDemoStore((s) => s.setScriptSystem);
  const themeMode = usePreferencesStore((s) => s.themeMode);
  const bgPreset = usePreferencesStore((s) => s.bgPreset);
  const accentPreset = usePreferencesStore((s) => s.accentPreset);
  const invertColors = usePreferencesStore((s) => s.invertColors);
  const preferencesReady = usePreferencesStore((s) => s.hydrated);
  const hydrate = usePreferencesStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setPrefersDark(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const effectiveDark =
      themeMode === "dark" || (themeMode === "system" && prefersDark);
    const bg = BG_HEX[bgPreset] ?? BG_HEX.rice;
    const accent = ACCENT_HEX[accentPreset] ?? ACCENT_HEX.ink;
    root.setAttribute(
      "data-theme",
      effectiveDark
        ? "dark"
        : bgPreset === "white"
          ? "white"
          : bgPreset === "bamboo"
            ? "bamboo"
            : "rice",
    );
    root.classList.toggle("dark", effectiveDark);
    for (const property of [
      "--k-color-primary",
      "--k-color-ios-primary",
      "--k-color-ios-primary-tint",
      "--k-color-ios-primary-shade",
    ]) {
      root.style.setProperty(property, "var(--qz-primary)");
    }

    if (invertColors) {
      root.style.setProperty("--qz-bg", accent);
      root.style.setProperty("--qz-surface", "#1D1D1D");
      root.style.setProperty("--qz-surface-muted", "#2A2A2A");
      root.style.setProperty("--qz-surface-elevated", "#242424");
      root.style.setProperty("--qz-border", "#3A3934");
      root.style.setProperty("--qz-border-strong", "#999287");
      root.style.setProperty("--qz-grid", "#514E47");
      root.style.setProperty("--qz-grid-outer", "#CFC9BD");
      root.style.setProperty("--qz-outline", "#69655C");
      root.style.setProperty("--qz-accent", "#D46358");
      root.style.setProperty("--qz-success", "#79A782");
      root.style.setProperty("--qz-error", "#E06D62");
      root.style.setProperty("--qz-warning", "#D7A85C");
      root.style.setProperty("--qz-overlay", "rgba(0, 0, 0, 0.7)");
      root.style.setProperty("--qz-text", bg.bg);
      root.style.setProperty("--qz-text-secondary", "#B6B1A6");
      root.style.setProperty("--qz-primary", bg.bg);
      root.style.setProperty("--qz-primary-contrast", accent);
      root.style.setProperty("--qz-ink", bg.bg);
      root.style.setProperty("--qz-ink-hint", "#D46358");
    } else {
      for (const property of [
        "--qz-bg",
        "--qz-surface",
        "--qz-surface-muted",
        "--qz-surface-elevated",
        "--qz-border",
        "--qz-border-strong",
        "--qz-grid",
        "--qz-grid-outer",
        "--qz-outline",
        "--qz-accent",
        "--qz-success",
        "--qz-error",
        "--qz-warning",
        "--qz-overlay",
        "--qz-text",
        "--qz-text-secondary",
        "--qz-primary",
        "--qz-primary-contrast",
        "--qz-ink",
        "--qz-ink-hint",
      ]) {
        root.style.removeProperty(property);
      }
      if (effectiveDark) return;
      root.style.setProperty("--qz-bg", bg.bg);
      root.style.setProperty("--qz-surface", bg.surface);
      root.style.setProperty("--qz-surface-muted", bg.muted);
      root.style.setProperty("--qz-border", bg.border);
      root.style.setProperty("--qz-text", "#111111");
      root.style.setProperty("--qz-primary", accent);
      root.style.setProperty("--qz-primary-contrast", "#FFFFFF");
    }
  }, [themeMode, bgPreset, accentPreset, invertColors, prefersDark]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", locale);
    void i18n.changeLanguage(locale);
    setDemoLocale(locale);
    setDemoScript(scriptSystem);
  }, [i18n, locale, scriptSystem, setDemoLocale, setDemoScript]);

  return (
    <KonstaProvider
      theme="ios"
      dark={themeMode === "dark" || (themeMode === "system" && prefersDark)}
    >
      {preferencesReady ? (
        children
      ) : (
        <AppLoading />
      )}
    </KonstaProvider>
  );
}
