import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Search } from "lucide-react-native";
import StatusBadge from "../StatusBadge";

export default function DeliveryHistoryTab({ theme, customerOrders }) {
  const [historySearch, setHistorySearch] = useState("");
  const [historyPage, setHistoryPage] = useState(1);
  const historyLimit = 6;

  const archivedOrders = customerOrders.filter((o) =>
    ["DELIVERED", "FAILED", "CANCELLED"].includes(o.status)
  );
  const filteredHistory = archivedOrders.filter((o) =>
    o.orderNumber.toLowerCase().includes(historySearch.toLowerCase())
  );
  const totalHistoryPages = Math.ceil(filteredHistory.length / historyLimit);
  const paginatedHistory = filteredHistory.slice(
    (historyPage - 1) * historyLimit,
    historyPage * historyLimit
  );

  return (
    <View style={{ gap: 16 }}>
      {/* Header & Search */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 12 },
        ]}
      >
        <Text style={[styles.heading, { color: theme.textPrimary }]}>
          ARCHIVED SHIPPED JOURNAL
        </Text>

        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.bgApp, borderColor: theme.border },
          ]}
        >
          <Search size={16} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.textPrimary }]}
            placeholder="Search order number..."
            placeholderTextColor={theme.textMuted}
            value={historySearch}
            onChangeText={(text) => {
              setHistorySearch(text);
              setHistoryPage(1);
            }}
          />
        </View>
      </View>

      {/* History List */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgCard, borderColor: theme.border },
        ]}
      >
        {paginatedHistory.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              No completed or archived logs matching search query.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {paginatedHistory.map((o) => (
              <View
                key={o.id}
                style={[
                  styles.historyCard,
                  { backgroundColor: theme.bgApp, borderColor: theme.border },
                ]}
              >
                <View style={styles.rowTop}>
                  <Text style={[styles.orderNum, { color: theme.textPrimary }]}>
                    #{o.orderNumber}
                  </Text>
                  <StatusBadge status={o.status} theme={theme} />
                </View>

                <View style={styles.rowMeta}>
                  <Text style={[styles.metaText, { color: theme.textSecondary }]}>
                    {o.pickupPincode} ➔ {o.dropPincode}
                  </Text>
                  <Text style={[styles.metaText, { color: theme.textMuted }]}>
                    {o.paymentType} • Ended {new Date(o.updatedAt).toLocaleDateString()}
                  </Text>
                  <Text style={[styles.chargeText, { color: theme.textPrimary }]}>
                    ₹{o.totalAmount}
                  </Text>
                </View>
              </View>
            ))}

            {totalHistoryPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  disabled={historyPage === 1}
                  onPress={() => setHistoryPage((p) => p - 1)}
                  style={[
                    styles.pageBtn,
                    {
                      backgroundColor: theme.bgApp,
                      borderColor: theme.border,
                      opacity: historyPage === 1 ? 0.5 : 1,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textSecondary }}>
                    Prev
                  </Text>
                </TouchableOpacity>
                <Text style={{ fontSize: 12, color: theme.textMuted }}>
                  Page {historyPage} of {totalHistoryPages}
                </Text>
                <TouchableOpacity
                  disabled={historyPage === totalHistoryPages}
                  onPress={() => setHistoryPage((p) => p + 1)}
                  style={[
                    styles.pageBtn,
                    {
                      backgroundColor: theme.bgApp,
                      borderColor: theme.border,
                      opacity: historyPage === totalHistoryPages ? 0.5 : 1,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textSecondary }}>
                    Next
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 6,
    borderWidth: 1,
  },
  heading: {
    fontSize: 14,
    fontWeight: "800",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  emptyBox: {
    paddingVertical: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 12,
    textAlign: "center",
  },
  historyCard: {
    padding: 14,
    borderRadius: 4,
    borderWidth: 1,
    gap: 8,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderNum: {
    fontSize: 13,
    fontWeight: "800",
  },
  rowMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "500",
  },
  chargeText: {
    fontSize: 13,
    fontWeight: "800",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
  },
  pageBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
  },
});
