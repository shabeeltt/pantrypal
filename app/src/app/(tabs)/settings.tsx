import { type ReactNode } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import Logo from "../../components/Logo";
import {
  useTheme,
  useThemeChoice,
  spacing,
  radius,
  controlHeight,
  fontSize,
  font,
} from "../../theme";

const repo = "https://github.com/shabeeltt/pantrypal";

const themeOptions = [
  { value: "system", label: "System", icon: "phone-portrait-outline" },
  { value: "light", label: "Light", icon: "sunny-outline" },
  { value: "dark", label: "Dark", icon: "moon-outline" },
] as const;

// a small grey heading above each group
function SectionTitle(props: { children: string }) {
  const colors = useTheme();
  return (
    <Text
      style={{
        color: colors.muted,
        fontSize: fontSize.small,
        fontFamily: font.bold,
        marginBottom: 6,
        marginTop: spacing.lg,
      }}
    >
      {props.children}
    </Text>
  );
}

// a white box that holds a group of rows
function Card(props: { children: ReactNode }) {
  const colors = useTheme();
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.line,
        borderWidth: 1,
        borderRadius: radius,
        overflow: "hidden",
      }}
    >
      {props.children}
    </View>
  );
}

// one line in a card: icon, label, and something on the right
function Row(props: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  last?: boolean;
}) {
  const colors = useTheme();
  return (
    <Pressable
      onPress={props.onPress}
      disabled={!props.onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: controlHeight + 8,
        paddingHorizontal: spacing.md,
        backgroundColor: pressed ? colors.line : "transparent",
        borderBottomWidth: props.last ? 0 : 1,
        borderBottomColor: colors.line,
      })}
    >
      <Ionicons name={props.icon} size={18} color={colors.muted} />
      <Text
        style={{
          flex: 1,
          color: colors.ink,
          fontSize: fontSize.body,
          fontFamily: font.regular,
        }}
      >
        {props.label}
      </Text>
      {props.value && (
        <Text
          style={{
            color: colors.muted,
            fontSize: fontSize.body,
            fontFamily: font.regular,
          }}
        >
          {props.value}
        </Text>
      )}
      {/* links get a small arrow so it's clear they open the browser */}
      {props.onPress && (
        <Ionicons name="open-outline" size={16} color={colors.muted} />
      )}
    </Pressable>
  );
}

export default function Settings() {
  const colors = useTheme();
  const { choice, setChoice } = useThemeChoice();
  const version = Constants.expoConfig?.version ?? "";

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.bg }}
    >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            color: colors.ink,
            fontSize: fontSize.title,
            fontFamily: font.bold,
            paddingTop: spacing.md,
          }}
        >
          Settings
        </Text>

        <SectionTitle>APPEARANCE</SectionTitle>
        {/* same look as the category picker on the item form */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: colors.surface,
            borderColor: colors.line,
            borderWidth: 1,
            borderRadius: radius,
            padding: 3,
            gap: 3,
          }}
        >
          {themeOptions.map((option) => {
            const selected = choice === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setChoice(option.value)}
                style={{
                  flex: 1,
                  height: controlHeight - 8,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  borderRadius: radius - 3,
                  backgroundColor: selected ? colors.green : "transparent",
                }}
              >
                <Ionicons
                  name={option.icon}
                  size={14}
                  color={selected ? "#fff" : colors.muted}
                />
                <Text
                  style={{
                    color: selected ? "#fff" : colors.ink,
                    fontSize: fontSize.body,
                    fontFamily: font.bold,
                  }}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text
          style={{
            color: colors.muted,
            fontSize: fontSize.small,
            fontFamily: font.regular,
            marginTop: 6,
          }}
        >
          System follows your phone's light or dark mode.
        </Text>

        <SectionTitle>ABOUT</SectionTitle>
        <Card>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              padding: spacing.md,
              borderBottomWidth: 1,
              borderBottomColor: colors.line,
            }}
          >
            <Logo size={44} />
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: colors.ink,
                  fontSize: fontSize.large,
                  fontFamily: font.bold,
                }}
              >
                PantryPal
              </Text>
              <Text
                style={{
                  color: colors.muted,
                  fontSize: fontSize.small,
                  fontFamily: font.regular,
                }}
              >
                Eat it before it expires.
              </Text>
            </View>
          </View>
          <Row
            icon="information-circle-outline"
            label="Version"
            value={version}
          />
          <Row icon="document-text-outline" label="License" value="MIT" />
          <Row
            icon="logo-github"
            label="Source code"
            onPress={() => Linking.openURL(repo)}
          />
          <Row
            icon="chatbubble-ellipses-outline"
            label="Report a problem or idea"
            onPress={() => Linking.openURL(`${repo}/issues`)}
            last
          />
        </Card>

        <Text
          style={{
            color: colors.muted,
            fontSize: fontSize.small,
            fontFamily: font.regular,
            textAlign: "center",
            marginTop: spacing.lg,
            lineHeight: 18,
          }}
        >
          A side project by shabeeltt, built in the open.{"\n"}Your items stay
          on your phone.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
