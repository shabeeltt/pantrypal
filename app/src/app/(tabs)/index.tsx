import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme, spacing, radius, controlHeight, fontSize, font } from "../../theme";

export default function Index() {
  const colors = useTheme();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.bg, padding: spacing.lg }}
    >
      <Text
        style={{
          color: colors.ink,
          fontSize: fontSize.title,
          fontFamily: font.bold,
        }}
      >
        Pantry
      </Text>

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.sm,
        }}
      >
        <Ionicons name="basket-outline" size={56} color={colors.muted} />
        <Text
          style={{
            color: colors.ink,
            fontSize: fontSize.large,
            fontFamily: font.bold,
          }}
        >
          Your pantry is empty
        </Text>
        <Text
          style={{
            color: colors.muted,
            fontSize: fontSize.body,
            textAlign: "center",
            fontFamily: font.regular,
          }}
        >
          Add what you have at home and we'll show what to use first.
        </Text>
        <Pressable
          onPress={() => router.push("/add-item")}
          style={{
            backgroundColor: colors.green,
            height: controlHeight,
            justifyContent: "center",
            paddingHorizontal: spacing.lg,
            borderRadius: radius,
            marginTop: spacing.md,
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontSize: fontSize.body,
              fontFamily: font.bold,
            }}
          >
            Add your first item
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
