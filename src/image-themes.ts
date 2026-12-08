type Palette = {
  bg: string;
  fg: string;
  muted: string;
  accent1: string;
  accent2: string;
  tagBg: string;
  tagFg: string;
  border: string;
};
export const IMAGE_PALETTES: Record<string, Palette> = {
  paper: {
    bg: "#fdfdfd",
    fg: "#1a1a1c",
    muted: "#8a8a8e",
    accent1: "#7c3aed",
    accent2: "#3b82f6",
    tagBg: "rgba(124,58,237,0.08)",
    tagFg: "#6d28d9",
    border: "#c8c8cc",
  },
  kraft: {
    bg: "#f5ebd8",
    fg: "#3d2f1e",
    muted: "#8a6f4a",
    accent1: "#b45309",
    accent2: "#d97706",
    tagBg: "rgba(180,83,9,0.12)",
    tagFg: "#92400e",
    border: "#c8a876",
  },
  mint: {
    bg: "#e8f5ec",
    fg: "#1a3a28",
    muted: "#5a8368",
    accent1: "#059669",
    accent2: "#10b981",
    tagBg: "rgba(5,150,105,0.12)",
    tagFg: "#047857",
    border: "#95c8a5",
  },
  peach: {
    bg: "#fde8e1",
    fg: "#3d1f18",
    muted: "#a77363",
    accent1: "#ea580c",
    accent2: "#f97316",
    tagBg: "rgba(234,88,12,0.12)",
    tagFg: "#c2410c",
    border: "#ecab93",
  },
  sky: {
    bg: "#e0f2fe",
    fg: "#0c2a3e",
    muted: "#5a7a95",
    accent1: "#0284c7",
    accent2: "#0ea5e9",
    tagBg: "rgba(2,132,199,0.12)",
    tagFg: "#0369a1",
    border: "#84bcd8",
  },
  lavender: {
    bg: "#eee7fa",
    fg: "#2a1a3e",
    muted: "#7a6a95",
    accent1: "#7c3aed",
    accent2: "#a78bfa",
    tagBg: "rgba(124,58,237,0.12)",
    tagFg: "#6d28d9",
    border: "#bba9de",
  },
  midnight: {
    bg: "#1a2238",
    fg: "#e8e8ea",
    muted: "#8a95b0",
    accent1: "#60a5fa",
    accent2: "#a78bfa",
    tagBg: "rgba(167,139,250,0.18)",
    tagFg: "#c4b5fd",
    border: "#3a4568",
  },
  charcoal: {
    bg: "#1a1b1e",
    fg: "#e8e8ea",
    muted: "#8a8a90",
    accent1: "#a78bfa",
    accent2: "#60a5fa",
    tagBg: "rgba(167,139,250,0.14)",
    tagFg: "#c4b5fd",
    border: "#3a3a40",
  },
  editorial: {
    bg: "#f5efe2", fg: "#2e271e", muted: "#6d5d4c",
    accent1: "#98452e", accent2: "#b97860", tagBg: "#ebe0cf",
    tagFg: "#753923", border: "#bba789",
  },
  blueprint: {
    bg: "#103aa4", fg: "#f6f8ff", muted: "#c2d2ff",
    accent1: "#ffdb78", accent2: "#88b9fd", tagBg: "#224bb2",
    tagFg: "#f0f4ff", border: "#89a5ed",
  },
  darkroom: {
    bg: "#141a18", fg: "#edf5ed", muted: "#a7beb1",
    accent1: "#a9efc0", accent2: "#588176", tagBg: "#25372e",
    tagFg: "#ccf2d7", border: "#5d7668",
  },
  colorprint: {
    bg: "#f8f5ef", fg: "#28231f", muted: "#6b5d54",
    accent1: "#a33f2d", accent2: "#637da1", tagBg: "#ede2df",
    tagFg: "#77382e", border: "#b9aa9f",
  },
};

export const FEATURED_IMAGE_THEME_IDS = ["editorial", "blueprint", "darkroom", "colorprint"] as const;

export const IMAGE_THEME_IDS = [
  ...FEATURED_IMAGE_THEME_IDS,
  "paper", "kraft", "mint", "peach", "sky", "lavender", "midnight", "charcoal",
] as const;

export function resolveImageTheme(value: string, dark: boolean): string {
  if (value === "random") return IMAGE_THEME_IDS[Math.floor(Math.random() * IMAGE_THEME_IDS.length)];
  if (IMAGE_THEME_IDS.some((theme) => theme === value)) return value;
  return dark ? "charcoal" : "paper";
}

export function imageRasterScale(width: number, height: number): number {
  // Keep both the longest edge and the pixel allocation within mobile canvas budgets.
  return Math.min(2, 8192 / Math.max(width, height), Math.sqrt(12_000_000 / (width * height)));
}
