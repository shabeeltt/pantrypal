import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme";

// tab icon with a soft green pill behind it when the tab is open.
// the tab bar only gives the icon a small 24px box, so the pill has a fixed
// size and sticks out of that box. padding would squash the icon to nothing.
function TabIcon(props: {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  focused: boolean;
}) {
  const colors = useTheme();

  // 0 = not selected, 1 = selected. moves smoothly between the two
  const progress = useSharedValue(props.focused ? 1 : 0);
  useEffect(() => {
    progress.set(withTiming(props.focused ? 1 : 0, { duration: 200 }));
  }, [props.focused, progress]);

  // the pill fades in and grows out from the middle
  const pillStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scaleX: 0.4 + progress.get() * 0.6 }],
  }));

  return (
    <View
      style={{
        width: 56,
        height: 30,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: 15, backgroundColor: colors.fineBg },
          pillStyle,
        ]}
      />
      <Ionicons name={props.name} size={22} color={props.color} />
    </View>
  );
}

export default function TabsLayout() {
  const colors = useTheme();
  return (
    <Tabs
      screenOptions={{
        sceneStyle: { backgroundColor: colors.bg },
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
        },
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: "BricolageGrotesque_600SemiBold" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Pantry",
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="basket-outline"
              color={color as string}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="settings-outline"
              color={color as string}
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}
