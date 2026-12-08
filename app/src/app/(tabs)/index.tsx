import { useCallback, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { getItems, type Item } from "../../db";
import {
  useTheme,
  spacing,
  radius,
  controlHeight,
  fontSize,
  font,
} from "../../theme";

const filters = ["All", "Fridge", "Freezer", "Shelf"];

const categoryIcons = {
  Fridge: "cube-outline",
  Freezer: "snow-outline",
  Shelf: "file-tray-stacked-outline",
} as const;

// how many days from today until the date. 0 is today, -1 was yesterday
function daysLeft(expiry: string) {
  const [year, month, day] = expiry.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((date.getTime() - today.getTime()) / 86400000);
}

// the chip text, and how worried we should be about the item
function freshness(expiry: string | null) {
  if (!expiry) return { text: "No date", level: "none" };

  const days = daysLeft(expiry);
  if (days < 0) return { text: `Expired ${-days}d ago`, level: "urgent" };
  if (days === 0) return { text: "Today", level: "urgent" };
  if (days === 1) return { text: "Tomorrow", level: "urgent" };
  if (days <= 3) return { text: `${days} days`, level: "soon" };
  if (days < 30) return { text: `${days} days`, level: "fine" };
  if (days < 365) {
    const months = Math.floor(days / 30);
    return { text: months === 1 ? "1 month" : `${months} months`, level: "fine" };
  }
  const years = Math.floor(days / 365);
  return { text: years === 1 ? "1 year" : `${years} years`, level: "fine" };
}

function FreshnessChip(props: { expiry: string | null }) {
  const colors = useTheme();
  const { text, level } = freshness(props.expiry);

  let color = colors.muted;
  let background = colors.line;
  if (level === "urgent") {
    color = colors.red;
    background = colors.expiredBg;
  } else if (level === "soon") {
    color = colors.soonInk;
    background = colors.soonBg;
  } else if (level === "fine") {
    color = colors.fineInk;
    background = colors.fineBg;
  }

  return (
    <View
      style={{
        backgroundColor: background,
        borderRadius: 6,
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
      }}
    >
      <Text style={{ color, fontSize: fontSize.small, fontFamily: font.bold }}>
        {text}
      </Text>
    </View>
  );
}

// number is the position in the list on screen, so it changes with search and filters
function ItemRow(props: { item: Item; number: number }) {
  const colors = useTheme();
  const item = props.item;
  const icon =
    categoryIcons[item.category as keyof typeof categoryIcons] ?? "cube-outline";

  return (
    // tap to open the item for editing
    <Pressable
      onPress={() => router.push({ pathname: "/item", params: { id: item.id } })}
      style={({ pressed }) => ({
        opacity: pressed ? 0.7 : 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: colors.surface,
        borderColor: colors.line,
        borderWidth: 1,
        borderRadius: radius,
        paddingHorizontal: 12,
        paddingVertical: 10,
      })}
    >
      {/* position number in a small rounded square */}
      <View
        style={{
          minWidth: 22,
          height: 22,
          paddingHorizontal: 4,
          borderRadius: 6,
          backgroundColor: colors.line,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: colors.ink, fontSize: 11, fontFamily: font.bold }}>
          {props.number}
        </Text>
      </View>
      <Ionicons name={icon} size={20} color={colors.muted} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text
          numberOfLines={2}
          style={{ color: colors.ink, fontSize: fontSize.large, fontFamily: font.bold }}
        >
          {item.name}
        </Text>
        <Text
          numberOfLines={1}
          style={{ color: colors.muted, fontSize: fontSize.small, fontFamily: font.regular }}
        >
          {item.category} · {item.quantity} {item.unit}
        </Text>
      </View>
      <FreshnessChip expiry={item.expiry_date} />
    </Pressable>
  );
}

export default function Index() {
  const colors = useTheme();
  const db = useSQLiteContext();
  // read straight away, so the first frame already has the items
  const [items, setItems] = useState(() => getItems(db));
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // reload every time this screen comes into view, e.g. after adding an item
  useFocusEffect(
    useCallback(() => {
      setItems(getItems(db));
    }, [db]),
  );

  // items that match the search box, then the ones in the selected filter
  const text = search.trim().toLowerCase();
  const matching = items.filter((item) => item.name.toLowerCase().includes(text));
  const visible = matching.filter((item) => filter === "All" || item.category === filter);

  // expired, or expiring within 3 days
  const attention = items.filter((item) => {
    const level = freshness(item.expiry_date).level;
    return level === "urgent" || level === "soon";
  }).length;

  let summary = items.length === 1 ? "1 item" : `${items.length} items`;
  if (attention > 0) summary += ` · ${attention} need attention`;

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.md }}
    >
      {/* header */}
      <View style={{ paddingTop: spacing.md, paddingBottom: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: colors.green,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="basket" size={18} color="#fff" />
          </View>
          <Text style={{ color: colors.ink, fontSize: fontSize.title, fontFamily: font.bold }}>
            Pantry
          </Text>
        </View>
        {items.length > 0 && (
          <Text
            style={{
              color: colors.muted,
              fontSize: fontSize.small,
              fontFamily: font.regular,
              marginTop: 4,
            }}
          >
            {summary}
          </Text>
        )}
      </View>

      {items.length === 0 && (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: spacing.sm,
            paddingHorizontal: spacing.md,
          }}
        >
          <Ionicons name="basket-outline" size={56} color={colors.muted} />
          <Text style={{ color: colors.ink, fontSize: fontSize.large, fontFamily: font.bold }}>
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
            onPress={() => router.push("/item")}
            style={{
              backgroundColor: colors.green,
              height: controlHeight,
              justifyContent: "center",
              paddingHorizontal: spacing.lg,
              borderRadius: radius,
              marginTop: spacing.md,
            }}
          >
            <Text style={{ color: "#fff", fontSize: fontSize.body, fontFamily: font.bold }}>
              Add your first item
            </Text>
          </Pressable>
        </View>
      )}

      {items.length > 0 && (
        <>
          {/* search box */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              height: controlHeight,
              backgroundColor: colors.surface,
              borderColor: colors.line,
              borderWidth: 1,
              borderRadius: radius,
              paddingHorizontal: 12,
            }}
          >
            <Ionicons name="search" size={16} color={colors.muted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search your pantry"
              placeholderTextColor={colors.muted}
              style={{
                flex: 1,
                color: colors.ink,
                fontSize: fontSize.body,
                fontFamily: font.regular,
              }}
            />
            {search !== "" && (
              <Pressable onPress={() => setSearch("")} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={colors.muted} />
              </Pressable>
            )}
          </View>

          {/* category filters */}
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginVertical: 12 }}
          >
            {filters.map((name) => {
              const selected = filter === name;
              // how many items this chip would show, with the current search
              let count = matching.length;
              if (name !== "All") {
                count = matching.filter((item) => item.category === name).length;
              }
              return (
                <Pressable
                  key={name}
                  onPress={() => setFilter(name)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    height: 34,
                    paddingHorizontal: 12,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: selected ? colors.green : colors.line,
                    backgroundColor: selected ? colors.green : colors.surface,
                  }}
                >
                  <Text
                    style={{
                      color: selected ? "#fff" : colors.ink,
                      fontSize: fontSize.small,
                      fontFamily: font.bold,
                    }}
                  >
                    {name}
                  </Text>
                  <Text
                    style={{
                      color: selected ? "#fff" : colors.muted,
                      opacity: selected ? 0.8 : 1,
                      fontSize: fontSize.small,
                      fontFamily: font.regular,
                    }}
                  >
                    {count}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <FlatList
            data={visible}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => <ItemRow item={item} number={index + 1} />}
            // extra space at the bottom so the add button doesn't cover the last item
            contentContainerStyle={{ gap: spacing.sm, paddingBottom: 88 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text
                style={{
                  color: colors.muted,
                  fontSize: fontSize.body,
                  fontFamily: font.regular,
                  textAlign: "center",
                  marginTop: spacing.lg,
                }}
              >
                No items match.
              </Text>
            }
          />

          {/* floating add button */}
          <Pressable
            onPress={() => router.push("/item")}
            style={{
              position: "absolute",
              right: spacing.md,
              bottom: spacing.md,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              height: 48,
              paddingHorizontal: 18,
              borderRadius: 12,
              backgroundColor: colors.green,
              elevation: 4,
            }}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={{ color: "#fff", fontSize: fontSize.body, fontFamily: font.bold }}>
              Add item
            </Text>
          </Pressable>
        </>
      )}
    </SafeAreaView>
  );
}
