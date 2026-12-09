import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function StatusBadge({ status, theme, size = "sm" }) {
  const key = (status || "PENDING").toUpperCase();
  const statusPalette = theme.status[key] || theme.status.PENDING;
  const isMd = size === "md";

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: theme.bgCard,
          borderColor: theme.border,
          paddingVertical: isMd ? 6 : 4,
          paddingHorizontal: isMd ? 12 : 9,
        },
      ]}
    >
      <View
        style={[
          styles.dot,
          {
            backgroundColor: statusPalette.dot,
          },
        ]}
      />
      <Text
        style={[
          styles.label,
          {
            color: theme.textPrimary,
            fontSize: isMd ? 11 : 10,
          },
        ]}
      >
        {key}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    borderRadius: 4,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
});
