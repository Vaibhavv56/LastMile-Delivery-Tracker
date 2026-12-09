import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Check, ChevronDown } from "lucide-react-native";

export function SelectField({
  label,
  valueLabel,
  placeholder = "-- Select --",
  onPress,
  disabled = false,
  theme,
}) {
  return (
    <View>
      {!!label && (
        <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      )}
      <TouchableOpacity
        disabled={disabled}
        onPress={onPress}
        style={[
          styles.selectBtn,
          {
            backgroundColor: disabled ? theme.bgApp : theme.bgCard,
            borderColor: theme.border,
            opacity: disabled ? 0.65 : 1,
          },
        ]}
      >
        <Text
          style={[
            styles.selectText,
            { color: valueLabel ? theme.textPrimary : theme.textMuted },
          ]}
          numberOfLines={1}
        >
          {valueLabel || placeholder}
        </Text>
        <ChevronDown size={15} color={theme.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

export function SelectPickerModal({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
  theme,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      >
        <View
          style={[
            styles.card,
            { backgroundColor: theme.bgCard, borderColor: theme.border },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={{ fontSize: 15, color: theme.textMuted }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={{ maxHeight: 360 }}>
            {options.map((opt, idx) => {
              const isSelected = String(selectedValue) === String(opt.value);
              return (
                <TouchableOpacity
                  key={`${opt.value}-${idx}`}
                  disabled={opt.disabled}
                  style={[
                    styles.option,
                    { borderBottomColor: theme.border },
                    isSelected && { backgroundColor: theme.primaryLight },
                    opt.disabled && { opacity: 0.45 },
                  ]}
                  onPress={() => {
                    onSelect(opt.value);
                    onClose();
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 13,
                      color: theme.textPrimary,
                      fontWeight: isSelected ? "700" : "500",
                    }}
                  >
                    {opt.label}
                  </Text>
                  {isSelected && <Check size={16} color={theme.primary} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  selectBtn: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 4,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  selectText: {
    fontSize: 13,
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 6,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 14,
    fontWeight: "800",
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
});
