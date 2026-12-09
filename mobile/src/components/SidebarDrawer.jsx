import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  TrendingUp,
  Layers,
  PlusCircle,
  Package,
  FileText,
  Bell,
  User,
  LogOut,
  X,
} from "lucide-react-native";

const DEFAULT_CUSTOMER_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: Layers },
  { key: "book", label: "Book Shipment", icon: PlusCircle },
  { key: "orders", label: "My Orders", icon: Package },
  { key: "history", label: "Delivery History", icon: FileText },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "profile", label: "My Profile", icon: User },
];

export default function SidebarDrawer({
  visible,
  onClose,
  title = "Customer",
  navItems,
  activeTab,
  onSelectTab,
  notificationsCount = 0,
  onLogout,
  theme,
}) {
  const insets = useSafeAreaInsets();
  const items = navItems || DEFAULT_CUSTOMER_ITEMS;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlayContainer}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View
          style={[
            styles.sidebar,
            {
              backgroundColor: theme.bgSidebar,
              paddingTop: insets.top,
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          {/* Sidebar Logo */}
          <View style={styles.logoHeader}>
            <View style={styles.logoLeft}>
              <TrendingUp size={22} color={theme.textSidebarActive} />
              <Text style={[styles.logoText, { color: theme.textSidebarActive }]}>
                {title}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={18} color={theme.textSidebar} />
            </TouchableOpacity>
          </View>

          {/* Menu Items */}
          <ScrollView style={styles.menu} contentContainerStyle={styles.menuContent}>
            {items.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.key ||
                (title === "Customer" && item.key === "orders" && activeTab === "track");
              const badgeCount =
                item.badgeCount !== undefined
                  ? item.badgeCount
                  : item.key === "notifications"
                  ? notificationsCount
                  : 0;

              return (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.menuItem,
                    isActive && { backgroundColor: theme.primary },
                  ]}
                  onPress={() => {
                    onSelectTab(item.key);
                    onClose();
                  }}
                  activeOpacity={0.8}
                >
                  <Icon
                    size={19}
                    color={isActive ? theme.textActiveItem : theme.textSidebar}
                  />
                  <Text
                    style={[
                      styles.menuLabel,
                      {
                        color: isActive ? theme.textActiveItem : theme.textSidebar,
                        fontWeight: isActive ? "700" : "500",
                      },
                    ]}
                  >
                    {item.label}
                  </Text>

                  {badgeCount > 0 && (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: item.badgeDanger
                            ? theme.danger
                            : isActive
                            ? theme.textActiveItem
                            : theme.primary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          {
                            color: item.badgeDanger
                              ? "#ffffff"
                              : isActive
                              ? theme.primary
                              : theme.textActiveItem,
                          },
                        ]}
                      >
                        {badgeCount}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Footer Logout */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                onClose();
                onLogout();
              }}
              activeOpacity={0.8}
            >
              <LogOut size={19} color="#ef4444" />
              <Text style={[styles.menuLabel, { color: "#ef4444", fontWeight: "600" }]}>
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    flexDirection: "row",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(9, 9, 11, 0.55)",
  },
  sidebar: {
    width: 264,
    height: "100%",
    borderRightWidth: 1,
    borderRightColor: "rgba(255, 255, 255, 0.08)",
    zIndex: 10,
  },
  logoHeader: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.06)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logoLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoText: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  menu: {
    flex: 1,
  },
  menuContent: {
    padding: 12,
    gap: 6,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 6,
  },
  menuLabel: {
    fontSize: 14,
  },
  badge: {
    marginLeft: "auto",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  footer: {
    paddingHorizontal: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.06)",
  },
});
