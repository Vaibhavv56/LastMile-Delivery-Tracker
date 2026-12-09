import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Menu, Sun, Moon, User } from "lucide-react-native";

export default function TopHeader({
  onOpenMenu,
  darkMode,
  onToggleDarkMode,
  user,
  profile,
  theme,
}) {
  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : user
    ? `${user.firstName} ${user.lastName || ""}`.trim()
    : "Valued Customer";

  const companyLabel = profile?.customerProfile?.companyName || "Personal Account";

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: theme.bgCard,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View style={styles.left}>
        <TouchableOpacity
          onPress={onOpenMenu}
          style={styles.menuBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Menu size={20} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.brand, { color: theme.textPrimary }]} numberOfLines={1}>
          LastMile Logistics
        </Text>
      </View>

      <View style={styles.right}>
        <TouchableOpacity
          onPress={onToggleDarkMode}
          style={[styles.themeBtn, { backgroundColor: "transparent" }]}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          {darkMode ? (
            <Sun size={18} color={theme.textPrimary} />
          ) : (
            <Moon size={18} color={theme.textPrimary} />
          )}
        </TouchableOpacity>

        <View style={styles.userBlock}>
          <View style={styles.userText}>
            <Text style={[styles.userName, { color: theme.textPrimary }]} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={[styles.companyText, { color: theme.textMuted }]} numberOfLines={1}>
              {companyLabel}
            </Text>
          </View>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: theme.primaryLight,
                borderColor: theme.border,
              },
            ]}
          >
            <User size={17} color={theme.primary} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexShrink: 1,
  },
  menuBtn: {
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  brand: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  themeBtn: {
    width: 34,
    height: 34,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  userBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  userText: {
    alignItems: "flex-end",
    maxWidth: 120,
  },
  userName: {
    fontSize: 12,
    fontWeight: "700",
  },
  companyText: {
    fontSize: 10,
    fontWeight: "600",
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
