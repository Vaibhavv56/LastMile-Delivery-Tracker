import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Bell } from "lucide-react-native";

export default function NotificationsTab({ theme, notifications }) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.bgCard, borderColor: theme.border },
      ]}
    >
      <View style={styles.header}>
        <Bell size={18} color={theme.primary} />
        <Text style={[styles.title, { color: theme.primary }]}>
          Consignment Operations Alert Trail
        </Text>
      </View>

      {notifications.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No notifications recorded yet.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {notifications.map((n, idx) => (
            <View
              key={n.id || idx}
              style={[
                styles.item,
                { backgroundColor: theme.bgApp, borderColor: theme.border },
              ]}
            >
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[styles.itemTitle, { color: theme.textPrimary }]}>
                  Shipment #{n.orderNumber} status changed to {n.status}
                </Text>
                <Text style={[styles.itemRemarks, { color: theme.textMuted }]}>
                  Remarks: {n.remarks}
                </Text>
              </View>
              <Text style={[styles.itemDate, { color: theme.textMuted }]}>
                {new Date(n.createdAt).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 6,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    flexShrink: 1,
  },
  emptyBox: {
    paddingVertical: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 12,
  },
  item: {
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: "800",
  },
  itemRemarks: {
    fontSize: 11,
  },
  itemDate: {
    fontSize: 10,
    fontWeight: "600",
  },
});
