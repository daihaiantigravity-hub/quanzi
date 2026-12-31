import { useEffect, useState, type ReactNode } from "react";
import { KonstaProvider } from "konsta/react";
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
  const [prefersDark, setPrefersDark] = useState(() =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const locale = useWritingDemoStore((s) => s.locale);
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

    if (effectiveDark) {
      root.setAttribute("data-theme", "dark");
      root.classList.add("dark");
      root.style.removeProperty("--qz-bg");
      root.style.removeProperty("--qz-surface");
      root.style.removeProperty("--qz-surface-muted");
      root.style.removeProperty("--qz-border");
      root.style.removeProperty("--qz-text");
      root.style.removeProperty("--qz-primary");
      root.style.removeProperty("--qz-primary-contrast");
      return;
    }

    const bg = BG_HEX[bgPreset] ?? BG_HEX.rice;
    root.classList.remove("dark");
    const accent = ACCENT_HEX[accentPreset] ?? ACCENT_HEX.ink;
    root.setAttribute(
      "data-theme",
      bgPreset === "white"
        ? "white"
        : bgPreset === "bamboo"
          ? "bamboo"
          : "rice",
    );

    if (invertColors) {
      root.style.setProperty("--qz-bg", accent);
      root.style.setProperty("--qz-surface", "#1D1D1D");
      root.style.setProperty("--qz-surface-muted", "#2A2A2A");
      root.style.setProperty("--qz-border", "#3A3A3A");
      root.style.setProperty("--qz-text", bg.bg);
      root.style.setProperty("--qz-primary", bg.bg);
      root.style.setProperty("--qz-primary-contrast", accent);
    } else {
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
  }, [locale]);

  return (
    <KonstaProvider
      theme="ios"
      dark={themeMode === "dark" || (themeMode === "system" && prefersDark)}
    >
      {preferencesReady ? (
        children
      ) : (
        <div
          className="flex min-h-dvh items-center justify-center bg-[var(--qz-bg)] text-sm text-[var(--qz-text-secondary)]"
          role="status"
          aria-live="polite"
        >
          Đang mở ứng dụng…
        </div>
      )}
    </KonstaProvider>
  );
}
