import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function Toast({ toast, onDismiss, theme }) {
  if (!toast) return null;

  const isSuccess = toast.type === "success";
  const accentColor = isSuccess ? theme.success : theme.danger;

  return (
    <View
      pointerEvents="box-none"
      style={styles.wrapper}
    >
      <View
        style={[
          styles.toast,
          {
            backgroundColor: theme.bgCard,
            borderColor: theme.border,
            borderLeftColor: accentColor,
            shadowColor: "#000",
          },
        ]}
      >
        <Text style={[styles.message, { color: theme.textPrimary }]} numberOfLines={2}>
          {toast.message}
        </Text>
        <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.close, { color: theme.textMuted }]}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: "center",
  },
  toast: {
    width: "100%",
    maxWidth: 400,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderLeftWidth: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  message: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    marginRight: 12,
  },
  close: {
    fontSize: 15,
    fontWeight: "600",
  },
});
