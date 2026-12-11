import { createContext, useContext } from "react";
import { Appearance, useColorScheme } from "react-native";
import Storage from "expo-sqlite/kv-store";

// the theme picked in settings. "system" follows the phone
export type ThemeChoice = "system" | "light" | "dark";

// the colours for a choice. "system" uses the phone's own mode
export function colorsFor(
  choice: ThemeChoice,
  phoneScheme: string | null | undefined,
) {
  if (choice === "dark") return darkColors;
  if (choice === "light") return lightColors;
  if (phoneScheme === "dark") return darkColors;
  return lightColors;
}

// shares the current choice with every screen, from the root layout.
// changing it re-renders the whole app in one go, so everything switches together
export const ThemeChoiceContext = createContext({
  choice: "system" as ThemeChoice,
  setChoice: (_choice: ThemeChoice) => {},
});

export function useThemeChoice() {
  return useContext(ThemeChoiceContext);
}

// the colours every screen uses
export function useTheme() {
  const { choice } = useThemeChoice();
  const scheme = useColorScheme();
  return colorsFor(choice, scheme);
}

// read the saved choice, it's kept on the phone between launches
export function getThemeChoice(): ThemeChoice {
  const saved = Storage.getItemSync("theme");
  if (saved === "light" || saved === "dark") return saved;
  return "system";
}

// the phone's own parts (date picker, status and navigation bars) follow this
export function applyThemeChoice(choice: ThemeChoice) {
  if (choice === "system") Appearance.setColorScheme("unspecified");
  else Appearance.setColorScheme(choice);
}

export function saveThemeChoice(choice: ThemeChoice) {
  Storage.setItemSync("theme", choice);
  applyThemeChoice(choice);
}

//light theme
export const lightColors = {
  bg: "#F4F7F1",
  ink: "#1B2E24",
  muted: "#56685D",
  line: "#D9E2D6",
  green: "#2F6B4A",
  leaf: "#4FA16F",
  surface: "#FFFFFF",
  amber: "#E0A32E",
  amberSoft: "#FBEFD0",
  red: "#C4513F",
  expiredBg: "#FFEDEA",
  soonBg: "#FFEDD9",
  fineBg: "#C2FFD3",
  soonInk: "#A8650F",
  fineInk: "#2F6B4A",
};

//dark theme
export const darkColors = {
  bg: "#0E100F",
  ink: "#F1F3F2",
  muted: "#9BA5A0",
  line: "#262B28",
  green: "#357853",
  leaf: "#4FA16F",
  surface: "#191C1A",
  amber: "#E0A32E",
  amberSoft: "#2C2212",
  red: "#E0705E",
  expiredBg: "#2E1917",
  soonBg: "#2C2212",
  fineBg: "#16291E",
  soonInk: "#E0A32E",
  fineInk: "#4FA16F",
};

export const spacing = { sm: 8, md: 16, lg: 24 };

// shared sizes so every screen looks the same
export const radius = 10;
export const controlHeight = 44;
export const fontSize = { small: 12, body: 14, large: 16, title: 22 };
export const font = {
  regular: "BricolageGrotesque_400Regular",
  bold: "BricolageGrotesque_600SemiBold",
};
