import { useRef, useState, type ComponentRef } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { router, usePreventRemove } from "expo-router";
import ConfirmDialog, { Overlay } from "../components/ConfirmDialog";
import {
  useTheme,
  spacing,
  radius,
  controlHeight,
  fontSize,
  font,
} from "../theme";
import { useSQLiteContext } from "expo-sqlite";
import { addItem } from "../db";

// limits for what people can type
const maxName = 60;
const maxNotes = 300;
const maxQuantity = 9999;

// keeps only a sensible number: digits, one dot, no extra zeros in front.
// the length is already limited by maxLength, so this rarely changes anything
function cleanQuantity(text: string) {
  let clean = text.replace(",", ".").replace(/[^0-9.]/g, "");
  const firstDot = clean.indexOf(".");
  if (firstDot !== -1) {
    clean = clean.slice(0, firstDot + 1) + clean.slice(firstDot + 1).replace(/\./g, "");
  }
  return clean.replace(/^0+(?=\d)/, "");
}

const units = ["g", "kg", "ml", "L", "pcs", "pack"];
const categories = [
  { name: "Fridge", icon: "cube-outline" },
  { name: "Freezer", icon: "snow-outline" },
  { name: "Shelf", icon: "file-tray-stacked-outline" },
] as const;

// turns a date into text like 2026-12-06
function isoDate(d: Date) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// a small button for the quick dates
function QuickDate(props: { label: string; onPress: () => void }) {
  const colors = useTheme();
  return (
    <Pressable
      onPress={props.onPress}
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.line,
        borderWidth: 1,
        borderRadius: radius,
        paddingVertical: 8,
        paddingHorizontal: 14,
      }}
    >
      <Text
        style={{
          color: colors.ink,
          fontSize: fontSize.small,
          fontFamily: font.bold,
        }}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

export default function AddItem() {
  const colors = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("pcs");
  const [category, setCategory] = useState("Fridge");
  const [expiry, setExpiry] = useState<Date | null>(null);
  const [notes, setNotes] = useState("");
  const [showPicker, setShowPicker] = useState(false);
  const [showUnits, setShowUnits] = useState(false);
  const [dialog, setDialog] = useState<"discard" | "save" | null>(null);
  const [leaving, setLeaving] = useState(false);

  const db = useSQLiteContext();

  // true if anything has been filled in
  const hasChanges =
    name.trim() !== "" ||
    notes.trim() !== "" ||
    expiry !== null ||
    quantity !== "1" ||
    unit !== "pcs" ||
    category !== "Fridge";
  const canSave = name.trim() !== "" && Number(quantity) > 0;

  // catches every way of leaving (cancel, back arrow, back gesture).
  // if a popup is open, back just closes the popup.
  // if something was typed, ask first.
  const disablePrevention = usePreventRemove(
    !leaving && (hasChanges || showUnits || dialog !== null),
    () => {
      if (showUnits) {
        setShowUnits(false);
      } else if (dialog) {
        setDialog(null);
      } else {
        Keyboard.dismiss();
        setDialog("discard");
      }
    },
  );

  function leave() {
    Keyboard.dismiss();
    setDialog(null);
    setLeaving(true);
    disablePrevention();
    router.back();
  }

  async function saveItem() {
    await addItem(db, {
      name: name.trim(),
      quantity: Number(quantity),
      unit,
      category,
      expiryDate: expiry ? isoDate(expiry) : null,
      notes: notes.trim(),
    });
    leave();
  }

  function changeQuantity(by: number) {
    const next = (Number(quantity) || 0) + by;
    // round to 2 decimals so 0.1 + 1 never shows as 1.0999999
    const clamped = Math.min(maxQuantity, Math.max(0, next));
    setQuantity(String(Math.round(clamped * 100) / 100));
  }

  function setExpiryIn(days: number, months = 0) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setMonth(d.getMonth() + months);
    setExpiry(d);
  }

  const label = {
    color: colors.ink,
    fontFamily: font.bold,
    fontSize: fontSize.small,
    marginBottom: 6,
  } as const;

  const field = {
    minHeight: controlHeight,
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius,
    paddingHorizontal: 12,
    color: colors.ink,
    fontFamily: font.regular,
    fontSize: fontSize.body,
  } as const;

  const stepButton = {
    width: controlHeight,
    height: controlHeight,
    borderRadius: radius,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
  } as const;

  const bigButton = {
    flexGrow: 1,
    flexBasis: 140,
    height: controlHeight,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius,
  } as const;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1 }}>
        {/* header */}
        <View
          style={{
            height: 56,
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            paddingHorizontal: spacing.md,
          }}
        >
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="arrow-back" size={22} color={colors.ink} />
          </Pressable>
          <Text
            style={{
              color: colors.ink,
              fontSize: fontSize.title,
              fontFamily: font.bold,
            }}
          >
            Add item
          </Text>
        </View>

        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{
              flexGrow: 1,
              padding: spacing.md,
              paddingTop: spacing.sm,
              gap: spacing.md,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <View>
              <Text style={label}>Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                maxLength={maxName}
                placeholder="e.g. Milk"
                placeholderTextColor={colors.muted}
                style={field}
              />
            </View>

            <View>
              <Text style={label}>Quantity</Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.sm,
                }}
              >
                <Pressable
                  onPress={() => changeQuantity(-1)}
                  style={stepButton}
                >
                  <Ionicons name="remove" size={18} color={colors.ink} />
                </Pressable>
                <TextInput
                  value={quantity}
                  onChangeText={(text) => setQuantity(cleanQuantity(text))}
                  // up to 4 digits, plus 2 after the dot, e.g. 9999.99
                  maxLength={quantity.includes(".") ? quantity.indexOf(".") + 3 : 4}
                  keyboardType="decimal-pad"
                  style={[field, { flex: 1, textAlign: "center" }]}
                />
                <Pressable onPress={() => changeQuantity(1)} style={stepButton}>
                  <Ionicons name="add" size={18} color={colors.ink} />
                </Pressable>
                <Pressable
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowUnits(true);
                  }}
                  style={[
                    field,
                    {
                      width: 80,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: colors.ink,
                      fontSize: fontSize.body,
                      fontFamily: font.regular,
                    }}
                  >
                    {unit}
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={14}
                    color={colors.muted}
                  />
                </Pressable>
              </View>
            </View>

            <View>
              <Text style={label}>Category</Text>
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
                {categories.map((c) => (
                  <Pressable
                    key={c.name}
                    onPress={() => setCategory(c.name)}
                    style={{
                      flex: 1,
                      height: controlHeight - 8,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      borderRadius: radius - 3,
                      backgroundColor:
                        category === c.name ? colors.green : "transparent",
                    }}
                  >
                    <Ionicons
                      name={c.icon}
                      size={14}
                      color={category === c.name ? "#fff" : colors.muted}
                    />
                    <Text
                      style={{
                        color: category === c.name ? "#fff" : colors.ink,
                        fontSize: fontSize.body,
                        fontFamily: font.bold,
                      }}
                    >
                      {c.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View>
              <Text style={label}>Expiry date</Text>
              <Pressable
                onPress={() => {
                  Keyboard.dismiss();
                  setShowPicker(true);
                }}
                style={[
                  field,
                  {
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  },
                ]}
              >
                <Text
                  style={{
                    color: expiry ? colors.ink : colors.muted,
                    fontFamily: font.regular,
                    fontSize: fontSize.body,
                  }}
                >
                  {expiry
                    ? expiry.toLocaleDateString("en-GB", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Pick a date (optional)"}
                </Text>
                <Ionicons
                  name="calendar-outline"
                  size={16}
                  color={colors.muted}
                />
              </Pressable>
              {showPicker && (
                <DateTimePicker
                  value={expiry ?? new Date()}
                  mode="date"
                  // no past dates, an expiry is always today or later
                  minimumDate={new Date()}
                  onValueChange={(_event, date) => {
                    setShowPicker(false);
                    setExpiry(date);
                  }}
                  onDismiss={() => setShowPicker(false)}
                />
              )}
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: spacing.sm,
                  marginTop: spacing.sm,
                }}
              >
                <QuickDate label="+3 days" onPress={() => setExpiryIn(3)} />
                <QuickDate label="+1 week" onPress={() => setExpiryIn(7)} />
                <QuickDate label="+1 month" onPress={() => setExpiryIn(0, 1)} />
              </View>
            </View>

            {/* notes take all the space that's left, so there's no empty gap */}
            <View style={{ flex: 1 }}>
              <Text style={label}>Notes (optional)</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                maxLength={maxNotes}
                onFocus={() =>
                  setTimeout(
                    () => scrollRef.current?.scrollToEnd({ animated: true }),
                    250,
                  )
                }
                placeholder="e.g. Opened on Friday, keep on middle rack"
                placeholderTextColor={colors.muted}
                multiline
                style={[
                  field,
                  {
                    flex: 1,
                    minHeight: 120,
                    paddingTop: 12,
                    textAlignVertical: "top",
                  },
                ]}
              />
              <Text
                style={{
                  alignSelf: "flex-end",
                  marginTop: 4,
                  color: colors.muted,
                  fontSize: fontSize.small,
                  fontFamily: font.regular,
                }}
              >
                {notes.length}/{maxNotes}
              </Text>
            </View>

          </ScrollView>

          {/* always at the bottom. side by side, stacked on a narrow screen */}
          <View
            style={{
              flexDirection: "row-reverse",
              flexWrap: "wrap",
              gap: spacing.sm,
              paddingHorizontal: spacing.md,
              paddingTop: spacing.sm,
              paddingBottom: spacing.md,
              borderTopWidth: 1,
              borderTopColor: colors.line,
            }}
          >
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setDialog("save");
              }}
              disabled={!canSave}
              style={[
                bigButton,
                { backgroundColor: colors.green, opacity: canSave ? 1 : 0.4 },
              ]}
            >
              <Text
                style={{
                  color: "#fff",
                  fontSize: fontSize.body,
                  fontFamily: font.bold,
                }}
              >
                Save item
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.back()}
              style={[
                bigButton,
                { borderWidth: 1, borderColor: colors.line },
              ]}
            >
              <Text
                style={{
                  color: colors.ink,
                  fontSize: fontSize.body,
                  fontFamily: font.bold,
                }}
              >
                Cancel
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* popups sit on top of the whole screen */}
      {showUnits && (
        <Overlay onClose={() => setShowUnits(false)}>
          {units.map((u) => (
            <Pressable
              key={u}
              onPress={() => {
                setUnit(u);
                setShowUnits(false);
              }}
              style={{
                height: controlHeight,
                justifyContent: "center",
                paddingHorizontal: 12,
                borderRadius: radius,
                backgroundColor: unit === u ? colors.green : "transparent",
              }}
            >
              <Text
                style={{
                  color: unit === u ? "#fff" : colors.ink,
                  fontSize: fontSize.body,
                  fontFamily: font.bold,
                }}
              >
                {u}
              </Text>
            </Pressable>
          ))}
        </Overlay>
      )}

      <ConfirmDialog
        visible={dialog === "discard"}
        title="Discard this item?"
        message="What you typed will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        danger
        onConfirm={leave}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        visible={dialog === "save"}
        title="Save this item?"
        message={`${name.trim()}, ${quantity} ${unit}`}
        confirmLabel="Save"
        cancelLabel="Keep editing"
        onConfirm={saveItem}
        onCancel={() => setDialog(null)}
      />
    </View>
  );
}
