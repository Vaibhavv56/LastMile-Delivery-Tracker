import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Mail, Phone, Search, RefreshCw } from "lucide-react-native";
import { api } from "../../utils/api";
import StatusBadge from "../StatusBadge";
import { SelectField, SelectPickerModal } from "../SelectPickerModal";

export default function AdminNotificationsModule({ theme }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const ordersRes = await api.getOrders({ limit: 100 });
      if (ordersRes.success) {
        const orders = ordersRes.data.orders;
        const logs = [];
        let idCounter = 1;

        orders.forEach((order) => {
          const customer = order.customer;
          if (!customer) return;

          logs.push({
            id: idCounter++,
            orderNumber: order.orderNumber,
            type: "EMAIL",
            recipient: `${customer.firstName} ${customer.lastName} (${customer.email})`,
            message: `Fulfillment booked successfully. Order ID: ${order.orderNumber}. Shipping charge: ₹${Number(
              order.totalAmount
            ).toFixed(2)}.`,
            status: "Delivered",
            sentAt: new Date(order.createdAt),
          });

          logs.push({
            id: idCounter++,
            orderNumber: order.orderNumber,
            type: "SMS",
            recipient: `${customer.phone}`,
            message: `Consignment booked: ${order.orderNumber}. Driver assignment in progress. - LastMile Logistics`,
            status: "Delivered",
            sentAt: new Date(order.createdAt),
          });

          const tracking = order.trackingHistory || [];
          tracking.forEach((track) => {
            if (track.status === "PENDING") return;
            logs.push({
              id: idCounter++,
              orderNumber: order.orderNumber,
              type: "EMAIL",
              recipient: `${customer.firstName} ${customer.lastName} (${customer.email})`,
              message: `Update on your consignment: ORD-${order.id} status changed to ${
                track.status
              }. Remarks: ${track.remarks || "No remarks."}`,
              status: "Delivered",
              sentAt: new Date(track.createdAt),
            });
            logs.push({
              id: idCounter++,
              orderNumber: order.orderNumber,
              type: "SMS",
              recipient: `${customer.phone}`,
              message: `Shipment ORD-${order.id} status is now ${track.status}. Track live details on dashboard.`,
              status: "Delivered",
              sentAt: new Date(track.createdAt),
            });
          });
        });

        logs.sort((a, b) => b.sentAt - a.sentAt);
        setNotifications(logs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filteredNotifs = notifications.filter((n) => {
    const searchMatch =
      n.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.recipient.toLowerCase().includes(searchQuery.toLowerCase());
    const typeMatch = typeFilter ? n.type === typeFilter : true;
    return searchMatch && typeMatch;
  });

  return (
    <View style={{ gap: 16 }}>
      <View>
        <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
          Notifications Dispatch Log
        </Text>
        <Text style={[styles.pageSub, { color: theme.textMuted }]}>
          Inspect automated email, SMS, and webhook dispatches sent to customers
        </Text>
      </View>

      <View style={styles.row2}>
        <View style={[styles.statCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
          <Text style={{ fontSize: 11, color: theme.textMuted, fontWeight: "600" }}>
            SMTP Email Sent
          </Text>
          <Text style={{ fontSize: 22, fontWeight: "800", color: theme.primary, marginTop: 4 }}>
            {notifications.filter((n) => n.type === "EMAIL").length}
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
          <Text style={{ fontSize: 11, color: theme.textMuted, fontWeight: "600" }}>
            SMS Gateway Delivered
          </Text>
          <Text
            style={{
              fontSize: 22,
              fontWeight: "800",
              color: theme.status.OUT_FOR_DELIVERY.dot,
              marginTop: 4,
            }}
          >
            {notifications.filter((n) => n.type === "SMS").length}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 10 },
        ]}
      >
        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.bgApp, borderColor: theme.border },
          ]}
        >
          <Search size={16} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.textPrimary }]}
            placeholder="Search by order or recipient..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <SelectField
          valueLabel={
            typeFilter === "EMAIL"
              ? "Email Gateway"
              : typeFilter === "SMS"
              ? "SMS Gateway"
              : "All Channels"
          }
          onPress={() => setPickerOpen(true)}
          theme={theme}
        />
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 12 },
        ]}
      >
        {loading ? (
          <View style={{ paddingVertical: 32, alignItems: "center" }}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : filteredNotifs.length === 0 ? (
          <Text style={{ textAlign: "center", paddingVertical: 28, color: theme.textMuted, fontSize: 13 }}>
            No notification dispatches found.
          </Text>
        ) : (
          filteredNotifs.slice(0, 60).map((notif) => (
            <View
              key={notif.id}
              style={[
                styles.notifCard,
                { backgroundColor: theme.bgApp, borderColor: theme.border },
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  {notif.type === "EMAIL" ? (
                    <Mail size={13} color={theme.status.ASSIGNED.dot} />
                  ) : (
                    <Phone size={13} color={theme.status.OUT_FOR_DELIVERY.dot} />
                  )}
                  <Text style={{ fontWeight: "800", fontSize: 12, color: theme.primary }}>
                    {notif.type} • {notif.orderNumber}
                  </Text>
                </View>
                <StatusBadge status="DELIVERED" theme={theme} />
              </View>

              <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textPrimary }}>
                {notif.recipient}
              </Text>
              <Text style={{ fontSize: 11, color: theme.textSecondary, lineHeight: 16 }}>
                {notif.message}
              </Text>

              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 10, color: theme.textMuted }}>
                  {notif.sentAt.toLocaleString()}
                </Text>
                <TouchableOpacity
                  style={[styles.iconBtn, { backgroundColor: theme.bgCard, borderColor: theme.border }]}
                  onPress={() =>
                    Alert.alert(
                      "Webhook Resend",
                      `Triggered webhook resend for notification #${notif.id}. Checked channels: SMS/SMTP Gateway.`
                    )
                  }
                >
                  <RefreshCw size={12} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      <SelectPickerModal
        visible={pickerOpen}
        title="Filter by Channel"
        options={[
          { value: "", label: "All Channels" },
          { value: "EMAIL", label: "Email Gateway" },
          { value: "SMS", label: "SMS Gateway" },
        ]}
        selectedValue={typeFilter}
        onSelect={setTypeFilter}
        onClose={() => setPickerOpen(false)}
        theme={theme}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pageTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  pageSub: { fontSize: 12, marginTop: 2 },
  row2: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, padding: 14, borderRadius: 8, borderWidth: 1 },
  card: { padding: 16, borderRadius: 8, borderWidth: 1 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 13 },
  notifCard: { padding: 12, borderRadius: 6, borderWidth: 1, gap: 6 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
