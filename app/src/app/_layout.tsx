import { useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import * as SystemUI from "expo-system-ui";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import {
  useFonts,
  BricolageGrotesque_400Regular,
  BricolageGrotesque_600SemiBold,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  ThemeChoiceContext,
  applyThemeChoice,
  colorsFor,
  darkColors,
  getThemeChoice,
  saveThemeChoice,
  type ThemeChoice,
} from "../theme";
import { migrate } from "../db";

// keep the splash screen up until the fonts are ready, then fade it out
SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 250, fade: true });

// use the theme picked in settings from the very first frame
applyThemeChoice(getThemeChoice());

export default function RootLayout() {
  // the theme choice lives here, so changing it updates every screen at once
  const [themeChoice, setThemeChoice] = useState(getThemeChoice);
  const colors = colorsFor(themeChoice, useColorScheme());

  function changeTheme(choice: ThemeChoice) {
    setThemeChoice(choice);
    saveThemeChoice(choice);
  }

  const [loaded] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
  });

  // the colour behind every screen. without this it's white,
  // and it shows for a moment while going back
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg);
  }, [colors.bg]);

  useEffect(() => {
    if (loaded) SplashScreen.hide();
  }, [loaded]);

  if (!loaded) return null;

  // give the navigation our colours too, so it never paints its own white
  const base = colors === darkColors ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, background: colors.bg, card: colors.bg },
  };

  return (
    <ThemeChoiceContext value={{ choice: themeChoice, setChoice: changeTheme }}>
      {/* opens pantrypal.db and runs migrate before showing any screen */}
      <SQLiteProvider databaseName="pantrypal.db" onInit={migrate}>
        <ThemeProvider value={navTheme}>
          {/* light icons on dark, dark icons on light */}
          <StatusBar style={colors === darkColors ? "light" : "dark"} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.ink,
              headerShadowVisible: false,
              headerTitleStyle: {
                fontFamily: "BricolageGrotesque_600SemiBold",
              },
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="item"
              options={{ headerShown: false, animation: "fade_from_bottom" }}
            />
          </Stack>
        </ThemeProvider>
      </SQLiteProvider>
    </ThemeChoiceContext>
  );
}
