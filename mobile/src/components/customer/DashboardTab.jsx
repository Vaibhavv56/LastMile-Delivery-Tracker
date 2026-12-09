import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { PlusCircle, Search, Package, User } from "lucide-react-native";
import StatusBadge from "../StatusBadge";

export default function DashboardTab({
  theme,
  activeOrders,
  deliveredOrders,
  pendingOrders,
  cancelledOrders,
  customerOrders,
  onNavigateTab,
  onSelectOrderDetails,
  onSelectOrderTrack,
}) {
  const summaryCards = [
    {
      label: "ACTIVE ORDERS",
      value: activeOrders.length,
      color: theme.primary,
    },
    {
      label: "DELIVERED ORDERS",
      value: deliveredOrders.length,
      color: theme.status.DELIVERED.dot,
    },
    {
      label: "PENDING DELIVERIES",
      value: pendingOrders.length,
      color: theme.status.PENDING.dot,
    },
    {
      label: "CANCELLED ORDERS",
      value: cancelledOrders.length,
      color: theme.status.FAILED.dot,
    },
  ];

  const quickActions = [
    { label: "Book Shipment", icon: PlusCircle, onPress: () => onNavigateTab("book") },
    { label: "Track Order", icon: Search, onPress: () => onNavigateTab("track") },
    { label: "View Orders", icon: Package, onPress: () => onNavigateTab("orders") },
    { label: "Profile", icon: User, onPress: () => onNavigateTab("profile") },
  ];

  return (
    <View style={styles.container}>
      {/* Summary Cards (2x2 Grid matching web 4-card layout) */}
      <View style={styles.grid}>
        {summaryCards.map((card, idx) => (
          <View
            key={idx}
            style={[
              styles.summaryCard,
              {
                backgroundColor: theme.bgCard,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>
              {card.label}
            </Text>
            <Text style={[styles.summaryValue, { color: card.color }]}>
              {card.value}
            </Text>
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: theme.bgCard, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          QUICK ACTIONS
        </Text>
        <View style={styles.grid}>
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.quickActionBtn,
                  {
                    backgroundColor: theme.bgApp,
                    borderColor: theme.border,
                  },
                ]}
                onPress={action.onPress}
                activeOpacity={0.8}
              >
                <Icon size={22} color={theme.primary} />
                <Text style={[styles.quickActionText, { color: theme.textSecondary }]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Recent Shipments */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: theme.bgCard, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          RECENT SHIPMENTS
        </Text>

        {customerOrders.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              No shipments found. Click Book Shipment to start.
            </Text>
          </View>
        ) : (
          <View style={styles.ordersList}>
            {customerOrders.slice(0, 4).map((o) => (
              <View
                key={o.id}
                style={[
                  styles.orderCard,
                  {
                    backgroundColor: theme.bgApp,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.orderHeader}>
                  <Text style={[styles.orderNum, { color: theme.textPrimary }]}>
                    #{o.orderNumber}
                  </Text>
                  <StatusBadge status={o.status} theme={theme} />
                </View>

                <View style={styles.orderMeta}>
                  <Text style={[styles.metaLine, { color: theme.textMuted }]}>
                    <Text style={{ fontWeight: "700", color: theme.textSecondary }}>
                      From:{" "}
                    </Text>
                    {o.pickupAddressLine}
                  </Text>
                  <Text style={[styles.metaLine, { color: theme.textMuted }]}>
                    <Text style={{ fontWeight: "700", color: theme.textSecondary }}>
                      To:{" "}
                    </Text>
                    {o.dropAddressLine}
                  </Text>
                  <Text style={[styles.metaLine, { color: theme.textMuted }]}>
                    <Text style={{ fontWeight: "700", color: theme.textSecondary }}>
                      Est. Delivery:{" "}
                    </Text>
                    {new Date(o.createdAt).toLocaleDateString()}
                  </Text>
                </View>

                <View style={[styles.orderActions, { borderTopColor: theme.border }]}>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      {
                        backgroundColor: theme.bgCard,
                        borderColor: theme.border,
                        borderWidth: 1,
                      },
                    ]}
                    onPress={() => onSelectOrderDetails(o.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.actionBtnText, { color: theme.textSecondary }]}>
                      View Details
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.primary }]}
                    onPress={() => onSelectOrderTrack(o.id)}
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.actionBtnText, { color: theme.textActiveItem }]}>
                      Track Shipment
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  summaryCard: {
    width: "48%",
    flexGrow: 1,
    padding: 16,
    borderRadius: 6,
    borderWidth: 1,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "900",
  },
  sectionCard: {
    padding: 18,
    borderRadius: 6,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 14,
  },
  quickActionBtn: {
    width: "48%",
    flexGrow: 1,
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "700",
  },
  emptyBox: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 12,
  },
  ordersList: {
    gap: 12,
  },
  orderCard: {
    padding: 14,
    borderRadius: 4,
    borderWidth: 1,
    gap: 10,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderNum: {
    fontSize: 13,
    fontWeight: "800",
  },
  orderMeta: {
    gap: 4,
  },
  metaLine: {
    fontSize: 12,
    lineHeight: 17,
  },
  orderActions: {
    flexDirection: "row",
    gap: 8,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
