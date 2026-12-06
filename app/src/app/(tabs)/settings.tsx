import { Text, View } from "react-native";
import { useTheme } from "../../theme";

export default function Settings() {
  const colors = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.bg,
      }}
    >
      <Text
        style={{
          color: colors.ink,
          fontSize: 20,
          fontFamily: "BricolageGrotesque_600SemiBold",
        }}
      >
        Settings
      </Text>
    </View>
  );
}
