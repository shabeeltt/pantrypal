import { useColorScheme } from "react-native";

//find whether phone is dark or light mode
export function useTheme() {
  const scheme = useColorScheme();
  //if dark theme use darkColors otherwise always use lightColors
  if (scheme === "dark") return darkColors;
  return lightColors;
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
