import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  User,
  Building,
  CloudLightning,
  ToggleLeft,
  Key,
  Check,
} from "lucide-react-native";
import { SelectField, SelectPickerModal } from "../SelectPickerModal";

const TABS = [
  { key: "profile", label: "Admin Profile", icon: User },
  { key: "company", label: "Company Profile", icon: Building },
  { key: "apis", label: "API Integrations", icon: CloudLightning },
  { key: "system", label: "Preferences", icon: ToggleLeft },
];

export default function AdminSettingsModule({ theme, user, onUpdateUser }) {
  const [activeTab, setActiveTab] = useState("profile");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || "System",
    lastName: user?.lastName || "Admin",
    email: user?.email || "admin@gmail.com",
    phone: user?.phone || "9999999999",
    currentPassword: "",
    newPassword: "",
  });

  const [companyForm, setCompanyForm] = useState({
    name: "LastMile Delivery Tracker Pvt Ltd",
    registrationNo: "CIN-U72200DL2024PTC123456",
    address: "Fulfillment Block, Sector 62, Noida, UP, 201301",
    supportEmail: "support@lastmiletracker.com",
    supportPhone: "+91-120-9999999",
  });

  const [apiForm, setApiForm] = useState({
    smtpHost: "smtp.mailgun.org",
    smtpPort: "587",
    smtpUsername: "postmaster@lastmiletracker.com",
    smtpPassword: "••••••••••••••••",
    smsApiUrl: "https://api.twilio.com/2010-04-01/Accounts",
    smsToken: "••••••••••••••••••••••••••••••••",
    mapsKey: "AIzaSyD-••••••••••••••••••••-•••••••",
  });

  const [sysPrefs, setSysPrefs] = useState({
    timezone: "Asia/Kolkata",
    currency: "INR (₹)",
    unitSystem: "Metric (KG, CM)",
    autoDispatch: "true",
  });

  const [activePicker, setActivePicker] = useState(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [c, a, p] = await Promise.all([
          AsyncStorage.getItem("settings_company"),
          AsyncStorage.getItem("settings_apis"),
          AsyncStorage.getItem("settings_prefs"),
        ]);
        if (c) setCompanyForm(JSON.parse(c));
        if (a) setApiForm(JSON.parse(a));
        if (p) setSysPrefs(JSON.parse(p));
      } catch (e) {
        console.error(e);
      }
    };
    loadSettings();
  }, []);

  const triggerSaveSuccess = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const pickerConfig = (() => {
    switch (activePicker) {
      case "timezone":
        return {
          title: "Default Timezone",
          options: [
            { value: "Asia/Kolkata", label: "India (IST - GMT+5:30)" },
            { value: "UTC", label: "UTC / GMT" },
            { value: "America/New_York", label: "New York (EST - GMT-5)" },
          ],
          selectedValue: sysPrefs.timezone,
          onSelect: (v) => setSysPrefs({ ...sysPrefs, timezone: v }),
        };
      case "currency":
        return {
          title: "Currency Symbol",
          options: [
            { value: "INR (₹)", label: "Rupees (INR - ₹)" },
            { value: "USD ($)", label: "Dollars (USD - $)" },
            { value: "EUR (€)", label: "Euros (EUR - €)" },
          ],
          selectedValue: sysPrefs.currency,
          onSelect: (v) => setSysPrefs({ ...sysPrefs, currency: v }),
        };
      case "unitSystem":
        return {
          title: "Default Metric Units",
          options: [
            { value: "Metric (KG, CM)", label: "Metric (KG, CM)" },
            { value: "Imperial (LB, IN)", label: "Imperial (LBs, IN)" },
          ],
          selectedValue: sysPrefs.unitSystem,
          onSelect: (v) => setSysPrefs({ ...sysPrefs, unitSystem: v }),
        };
      case "autoDispatch":
        return {
          title: "Auto Driver Allocator engine",
          options: [
            { value: "true", label: "Enable Auto-Assignment Algorithm" },
            { value: "false", label: "Manual Dispatcher Select Only" },
          ],
          selectedValue: sysPrefs.autoDispatch,
          onSelect: (v) => setSysPrefs({ ...sysPrefs, autoDispatch: v }),
        };
      default:
        return null;
    }
  })();

  return (
    <View style={{ gap: 16 }}>
      <View>
        <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
          Console Settings
        </Text>
        <Text style={[styles.pageSub, { color: theme.textMuted }]}>
          Configure administrative policies, corporate credentials, and server nodes
        </Text>
      </View>

      {saveSuccess && (
        <View
          style={[
            styles.successBanner,
            { backgroundColor: theme.status.DELIVERED.bg },
          ]}
        >
          <Check size={15} color={theme.status.DELIVERED.text} />
          <Text style={{ color: theme.status.DELIVERED.text, fontSize: 12, fontWeight: "700" }}>
            Preferences Saved Successfully
          </Text>
        </View>
      )}

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.tabsWrap, { borderBottomColor: theme.border }]}
        contentContainerStyle={{ gap: 16 }}
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setActiveTab(t.key)}
              style={[
                styles.tabBtn,
                active && { borderBottomWidth: 2, borderBottomColor: theme.primary },
              ]}
            >
              <Icon size={14} color={active ? theme.primary : theme.textMuted} />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "600",
                  color: active ? theme.primary : theme.textMuted,
                }}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <View
          style={[
            styles.card,
            { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 12 },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Credentials Update
          </Text>
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>First Name *</Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
                ]}
                value={profileForm.firstName}
                onChangeText={(v) => setProfileForm({ ...profileForm, firstName: v })}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Last Name *</Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
                ]}
                value={profileForm.lastName}
                onChangeText={(v) => setProfileForm({ ...profileForm, lastName: v })}
              />
            </View>
          </View>

          <View>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Corporate Email Address *
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textMuted },
              ]}
              editable={false}
              value={profileForm.email}
            />
          </View>

          <View>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Admin Phone *</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
              ]}
              value={profileForm.phone}
              onChangeText={(v) => setProfileForm({ ...profileForm, phone: v })}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Key size={15} color={theme.textPrimary} />
            <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginBottom: 0 }]}>
              Security Settings
            </Text>
          </View>

          <View>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Current Password</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
              ]}
              secureTextEntry
              value={profileForm.currentPassword}
              onChangeText={(v) => setProfileForm({ ...profileForm, currentPassword: v })}
            />
          </View>

          <View>
            <Text style={[styles.label, { color: theme.textSecondary }]}>New Password</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
              ]}
              secureTextEntry
              value={profileForm.newPassword}
              onChangeText={(v) => setProfileForm({ ...profileForm, newPassword: v })}
            />
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={() => {
              if (onUpdateUser) {
                onUpdateUser({
                  firstName: profileForm.firstName,
                  lastName: profileForm.lastName,
                  phone: profileForm.phone,
                });
              }
              triggerSaveSuccess();
            }}
          >
            <Text style={{ color: theme.textActiveItem, fontWeight: "700", fontSize: 13 }}>
              Save Profile Preferences
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Company Tab */}
      {activeTab === "company" && (
        <View
          style={[
            styles.card,
            { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 12 },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Corporate Details
          </Text>

          <InputField
            label="Registered Corporate Name"
            value={companyForm.name}
            onChangeText={(v) => setCompanyForm({ ...companyForm, name: v })}
            theme={theme}
          />
          <InputField
            label="Business Incorporation CIN (India)"
            value={companyForm.registrationNo}
            onChangeText={(v) => setCompanyForm({ ...companyForm, registrationNo: v })}
            theme={theme}
          />
          <InputField
            label="Headquarters Registered Address"
            value={companyForm.address}
            onChangeText={(v) => setCompanyForm({ ...companyForm, address: v })}
            theme={theme}
          />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <InputField
                label="Billing Support Email"
                value={companyForm.supportEmail}
                onChangeText={(v) => setCompanyForm({ ...companyForm, supportEmail: v })}
                theme={theme}
              />
            </View>
            <View style={{ flex: 1 }}>
              <InputField
                label="Support Helpline"
                value={companyForm.supportPhone}
                onChangeText={(v) => setCompanyForm({ ...companyForm, supportPhone: v })}
                theme={theme}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={async () => {
              await AsyncStorage.setItem("settings_company", JSON.stringify(companyForm));
              triggerSaveSuccess();
            }}
          >
            <Text style={{ color: theme.textActiveItem, fontWeight: "700", fontSize: 13 }}>
              Save Company Profile
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* API Integrations Tab */}
      {activeTab === "apis" && (
        <View
          style={[
            styles.card,
            { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 12 },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            SMTP Gateway Configuration
          </Text>
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <InputField
                label="SMTP Host"
                value={apiForm.smtpHost}
                onChangeText={(v) => setApiForm({ ...apiForm, smtpHost: v })}
                theme={theme}
              />
            </View>
            <View style={{ flex: 1 }}>
              <InputField
                label="SMTP Port"
                value={apiForm.smtpPort}
                onChangeText={(v) => setApiForm({ ...apiForm, smtpPort: v })}
                theme={theme}
              />
            </View>
          </View>

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <InputField
                label="SMTP Username"
                value={apiForm.smtpUsername}
                onChangeText={(v) => setApiForm({ ...apiForm, smtpUsername: v })}
                theme={theme}
              />
            </View>
            <View style={{ flex: 1 }}>
              <InputField
                label="SMTP Password"
                secureTextEntry
                value={apiForm.smtpPassword}
                onChangeText={(v) => setApiForm({ ...apiForm, smtpPassword: v })}
                theme={theme}
              />
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            SMS & Maps Gateway
          </Text>
          <InputField
            label="SMS Gateway API Endpoint"
            value={apiForm.smsApiUrl}
            onChangeText={(v) => setApiForm({ ...apiForm, smsApiUrl: v })}
            theme={theme}
          />
          <InputField
            label="Auth Token API Key"
            secureTextEntry
            value={apiForm.smsToken}
            onChangeText={(v) => setApiForm({ ...apiForm, smsToken: v })}
            theme={theme}
          />
          <InputField
            label="Maps SDK API Key"
            secureTextEntry
            value={apiForm.mapsKey}
            onChangeText={(v) => setApiForm({ ...apiForm, mapsKey: v })}
            theme={theme}
          />

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={async () => {
              await AsyncStorage.setItem("settings_apis", JSON.stringify(apiForm));
              triggerSaveSuccess();
            }}
          >
            <Text style={{ color: theme.textActiveItem, fontWeight: "700", fontSize: 13 }}>
              Save Integration Nodes
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* System Preferences Tab */}
      {activeTab === "system" && (
        <View
          style={[
            styles.card,
            { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 12 },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            System Preferences
          </Text>

          <SelectField
            label="Default Timezone"
            valueLabel={sysPrefs.timezone}
            onPress={() => setActivePicker("timezone")}
            theme={theme}
          />
          <SelectField
            label="Currency Symbol"
            valueLabel={sysPrefs.currency}
            onPress={() => setActivePicker("currency")}
            theme={theme}
          />
          <SelectField
            label="Default Metric Units"
            valueLabel={sysPrefs.unitSystem}
            onPress={() => setActivePicker("unitSystem")}
            theme={theme}
          />
          <SelectField
            label="Auto Driver Allocator Engine"
            valueLabel={
              sysPrefs.autoDispatch === "true"
                ? "Enable Auto-Assignment Algorithm"
                : "Manual Dispatcher Select Only"
            }
            onPress={() => setActivePicker("autoDispatch")}
            theme={theme}
          />

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={async () => {
              await AsyncStorage.setItem("settings_prefs", JSON.stringify(sysPrefs));
              triggerSaveSuccess();
            }}
          >
            <Text style={{ color: theme.textActiveItem, fontWeight: "700", fontSize: 13 }}>
              Save Preferences
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {pickerConfig && (
        <SelectPickerModal
          visible={!!activePicker}
          title={pickerConfig.title}
          options={pickerConfig.options}
          selectedValue={pickerConfig.selectedValue}
          onSelect={pickerConfig.onSelect}
          onClose={() => setActivePicker(null)}
          theme={theme}
        />
      )}
    </View>
  );
}

function InputField({ label, value, onChangeText, secureTextEntry = false, theme }) {
  return (
    <View>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
        ]}
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pageTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  pageSub: { fontSize: 12, marginTop: 2 },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 6,
  },
  tabsWrap: { borderBottomWidth: 1 },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  card: { padding: 18, borderRadius: 8, borderWidth: 1 },
  sectionTitle: { fontSize: 15, fontWeight: "800", marginBottom: 4 },
  row2: { flexDirection: "row", gap: 10 },
  label: { fontSize: 12, fontWeight: "700", marginBottom: 6 },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 4,
    borderWidth: 1,
    fontSize: 13,
  },
  divider: { height: 1, marginVertical: 4 },
  primaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
});
