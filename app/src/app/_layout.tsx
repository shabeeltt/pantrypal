import { useEffect } from "react";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import * as SystemUI from "expo-system-ui";
import {
  useFonts,
  BricolageGrotesque_400Regular,
  BricolageGrotesque_600SemiBold,
} from "@expo-google-fonts/bricolage-grotesque";
import { useTheme, darkColors } from "../theme";
import { migrate } from "../db";

export default function RootLayout() {
  const colors = useTheme();
  const [loaded] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
  });

  // the colour behind every screen. without this it's white,
  // and it shows for a moment while going back
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg);
  }, [colors.bg]);

  if (!loaded) return null;

  // give the navigation our colours too, so it never paints its own white
  const base = colors === darkColors ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, background: colors.bg, card: colors.bg },
  };

  return (
    // opens pantrypal.db and runs migrate before showing any screen
    <SQLiteProvider databaseName="pantrypal.db" onInit={migrate}>
      <ThemeProvider value={navTheme}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerTintColor: colors.ink,
            headerShadowVisible: false,
            headerTitleStyle: { fontFamily: "BricolageGrotesque_600SemiBold" },
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="add-item"
            options={{ headerShown: false, animation: "fade_from_bottom" }}
          />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
