export type ThemeMode = "light" | "dark";

export type ThemePalette = {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
};

export type ThemeDefinition = {
  name: string;
  light: ThemePalette;
  dark: ThemePalette;
};

export const THEMES = {
  sage_warm_stone: {
    name: "Sage & Warm Stone",
    light: {
      bg: "#F6F5F0",
      surface: "#FFFFFF",
      border: "#E3E0D8",
      text: "#232623",
      muted: "#636963",
      accent: "#6F927D",
      accentSoft: "#E6EFE9",
    },
    dark: {
      bg: "#161816",
      surface: "#1F2320",
      border: "#2F3530",
      text: "#E7EAE6",
      muted: "#9CA49E",
      accent: "#84A892",
      accentSoft: "#26352C",
    },
  },
  dusty_slate_oat: {
    name: "Dusty Slate & Oat",
    light: {
      bg: "#F4F5F8",
      surface: "#FCFDFE",
      border: "#DFE3EC",
      text: "#1E2430",
      muted: "#5E6778",
      accent: "#6E85A8",
      accentSoft: "#E7ECF4",
    },
    dark: {
      bg: "#14171D",
      surface: "#1C2029",
      border: "#2C323F",
      text: "#E5E9F0",
      muted: "#98A2B3",
      accent: "#879EC2",
      accentSoft: "#252E3D",
    },
  },
  terracotta_linen: {
    name: "Terracotta & Linen",
    light: {
      bg: "#F8F4F1",
      surface: "#FFFDFB",
      border: "#E7DDD6",
      text: "#2B2320",
      muted: "#6E605B",
      accent: "#B57B68",
      accentSoft: "#F4E8E3",
    },
    dark: {
      bg: "#191514",
      surface: "#231E1C",
      border: "#362F2C",
      text: "#EDE6E2",
      muted: "#A99B95",
      accent: "#C7907E",
      accentSoft: "#362723",
    },
  },
  botanical_meadow_mist: {
    name: "Botanical Meadow & Mist",
    light: {
      bg: "#F5F7F3",
      surface: "#FFFFFF",
      border: "#DCE4D7",
      text: "#1F2821",
      muted: "#5B6B5E",
      accent: "#7E9E75",
      accentSoft: "#E8F0E5",
    },
    dark: {
      bg: "#151916",
      surface: "#1D231E",
      border: "#2E382F",
      text: "#E4ECE4",
      muted: "#96A899",
      accent: "#92B389",
      accentSoft: "#253326",
    },
  },
} as const satisfies Record<string, ThemeDefinition>;

export type ThemeId = keyof typeof THEMES;

export const DEFAULT_THEME: ThemeId = "sage_warm_stone";
export const DEFAULT_MODE: ThemeMode = "light";

const THEME_STORAGE_KEY = "study-agent-theme";
const MODE_STORAGE_KEY = "study-agent-theme-mode";

export function isThemeId(value: string | null): value is ThemeId {
  return Boolean(value && value in THEMES);
}

export function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark";
}

export function getSavedTheme(): { theme: ThemeId; mode: ThemeMode } {
  try {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const storedMode = localStorage.getItem(MODE_STORAGE_KEY);
    return {
      theme: isThemeId(storedTheme) ? storedTheme : DEFAULT_THEME,
      mode: isThemeMode(storedMode) ? storedMode : DEFAULT_MODE,
    };
  } catch {
    return { theme: DEFAULT_THEME, mode: DEFAULT_MODE };
  }
}

export function applyTheme(theme: ThemeId, mode: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.mode = mode;
  root.classList.toggle("dark", mode === "dark");

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function initTheme() {
  const { theme, mode } = getSavedTheme();
  applyTheme(theme, mode);
}
