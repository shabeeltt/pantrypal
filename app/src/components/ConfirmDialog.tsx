import { type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import {
  useTheme,
  spacing,
  radius,
  controlHeight,
  fontSize,
  font,
} from "../theme";

// a dimmed layer with a card in the middle. tap outside the card to close.
// it lives inside the screen, so it moves together with the screen.
export function Overlay(props: { onClose: () => void; children: ReactNode }) {
  const colors = useTheme();
  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(120)}
      style={StyleSheet.absoluteFill}
    >
      <Pressable
        onPress={props.onClose}
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.6)",
          justifyContent: "center",
          padding: spacing.lg,
        }}
      >
        {/* the empty onPress stops taps on the card from closing it */}
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.line,
            borderWidth: 1,
            borderRadius: 16,
            padding: spacing.md,
          }}
        >
          {props.children}
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

// asks "are you sure?" in the app's own style
export default function ConfirmDialog(props: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const colors = useTheme();
  if (!props.visible) return null;

  const button = {
    flex: 1,
    height: controlHeight,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius,
  } as const;

  return (
    <Overlay onClose={props.onCancel}>
      <Text
        style={{
          color: colors.ink,
          fontSize: fontSize.large,
          fontFamily: font.bold,
        }}
      >
        {props.title}
      </Text>
      <Text
        style={{
          color: colors.muted,
          fontSize: fontSize.body,
          fontFamily: font.regular,
          marginTop: spacing.sm,
        }}
      >
        {props.message}
      </Text>
      <View
        style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.lg }}
      >
        <Pressable
          onPress={props.onCancel}
          style={[button, { borderWidth: 1, borderColor: colors.line }]}
        >
          <Text
            style={{
              color: colors.ink,
              fontSize: fontSize.body,
              fontFamily: font.bold,
            }}
          >
            {props.cancelLabel}
          </Text>
        </Pressable>
        <Pressable
          onPress={props.onConfirm}
          style={[
            button,
            { backgroundColor: props.danger ? colors.red : colors.green },
          ]}
        >
          <Text
            style={{
              color: "#fff",
              fontSize: fontSize.body,
              fontFamily: font.bold,
            }}
          >
            {props.confirmLabel}
          </Text>
        </Pressable>
      </View>
    </Overlay>
  );
}
