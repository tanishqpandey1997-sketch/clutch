// Clutch design system, from the tokens the user supplied (colors, type scale, radii, spacing).
export const color = {
  ink: "#000000",
  paper: "#ffffff",
  mist: "#e2e2e2",
  graphite: "#595959",
  indigo: "#4d49fc",
  cyan: "#00b6ff",
  green: "#24cb71",
  orange: "#ff7237",
  lime: "#e4ff97",
  lilac: "#c4baff",
  blush: "#ffc9c1",
  aqua: "#c7f8fb",
  teal: "#33dfdf",
  mustard: "#b98e01",
  // roles
  bg: "#ffffff",
  fg: "#000000",
  muted: "#595959",
  line: "#e2e2e2",
  panel: "#f2f2f2",
  good: "#0f8f4a",
  warn: "#d4470d",
};

export const font = {
  regular: "Inter_400Regular",
  book: "Inter_300Light",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  heavy: "Inter_800ExtraBold",
  mono: "JetBrainsMono_400Regular",
  monoMedium: "JetBrainsMono_500Medium",
};

export const type = {
  caption: { fontSize: 12, lineHeight: 16, letterSpacing: 0.48 },
  bodySm: { fontSize: 16, lineHeight: 23, letterSpacing: -0.11 },
  body: { fontSize: 18, lineHeight: 25, letterSpacing: -0.18 },
  heading: { fontSize: 24, lineHeight: 32, letterSpacing: -0.24 },
  headingLg: { fontSize: 56, lineHeight: 60, letterSpacing: -0.84 },
};

export const radius = { tag: 8, card: 16, button: 50, icon: 2 };
export const space = { 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32, 40: 40, 48: 48 };
export const shadow = { shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 35, shadowOffset: { width: 0, height: 24 }, elevation: 8 };
