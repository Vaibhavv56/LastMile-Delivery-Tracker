import React, { useState, useEffect, useCallback } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getTheme } from "./src/theme/colors";
import {
  loadCustomApiBaseUrl,
  registerToastListener,
  registerUnauthorizedListener,
} from "./src/utils/api";
import Toast from "./src/components/Toast";
import AuthScreen from "./src/screens/AuthScreen";
import CustomerDashboardScreen from "./src/screens/CustomerDashboardScreen";
import AgentDashboardScreen from "./src/screens/AgentDashboardScreen";
import AdminDashboardScreen from "./src/screens/AdminDashboardScreen";

export default function App() {
  const [booting, setBooting] = useState(true);
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);

  const theme = getTheme(darkMode);

  useEffect(() => {
    let timer;
    const unsubToast = registerToastListener((nextToast) => {
      setToast(nextToast);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setToast(null), 4000);
    });

    const unsubUnauth = registerUnauthorizedListener(() => {
      setToken("");
      setUser(null);
    });

    return () => {
      if (timer) clearTimeout(timer);
      unsubToast();
      unsubUnauth();
    };
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await loadCustomApiBaseUrl();
        const [savedToken, savedUser, savedTheme] = await Promise.all([
          AsyncStorage.getItem("token"),
          AsyncStorage.getItem("user"),
          AsyncStorage.getItem("theme"),
        ]);

        if (savedTheme === "dark") {
          setDarkMode(true);
        }

        if (savedToken && savedUser) {
          const parsed = JSON.parse(savedUser);
          if (["ADMIN", "AGENT", "CUSTOMER"].includes(parsed?.role)) {
            setToken(savedToken);
            setUser(parsed);
          } else {
            await AsyncStorage.removeItem("token");
            await AsyncStorage.removeItem("user");
          }
        }
      } catch (err) {
        console.error("Bootstrap error:", err);
      } finally {
        setBooting(false);
      }
    };

    bootstrap();
  }, []);

  const handleToggleDarkMode = useCallback(async (nextVal) => {
    setDarkMode(nextVal);
    await AsyncStorage.setItem("theme", nextVal ? "dark" : "light");
  }, []);

  const handleLoginSuccess = useCallback(async (newToken, newUser) => {
    await AsyncStorage.setItem("token", newToken);
    await AsyncStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const handleUpdateUser = useCallback(
    async (updatedDetails) => {
      const updated = { ...user, ...updatedDetails };
      await AsyncStorage.setItem("user", JSON.stringify(updated));
      setUser(updated);
    },
    [user]
  );

  const handleLogout = useCallback(async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    setToken("");
    setUser(null);
  }, []);

  const renderRoleDashboard = () => {
    if (user?.role === "AGENT") {
      return (
        <AgentDashboardScreen
          user={user}
          onLogout={handleLogout}
          darkMode={darkMode}
          setDarkMode={handleToggleDarkMode}
          theme={theme}
        />
      );
    }

    if (user?.role === "CUSTOMER") {
      return (
        <CustomerDashboardScreen
          user={user}
          onLogout={handleLogout}
          darkMode={darkMode}
          setDarkMode={handleToggleDarkMode}
          theme={theme}
        />
      );
    }

    return (
      <AdminDashboardScreen
        user={user}
        onUpdateUser={handleUpdateUser}
        onLogout={handleLogout}
        darkMode={darkMode}
        setDarkMode={handleToggleDarkMode}
        theme={theme}
      />
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.bgCard }]}
        edges={["top", "left", "right", "bottom"]}
      >
        <StatusBar style={darkMode ? "light" : "dark"} />

        {booting ? (
          <View style={[styles.bootScreen, { backgroundColor: theme.bgApp }]}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : !token || !user ? (
          <AuthScreen theme={theme} onLoginSuccess={handleLoginSuccess} />
        ) : (
          renderRoleDashboard()
        )}

        <Toast
          toast={toast}
          onDismiss={() => setToast(null)}
          theme={theme}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  bootScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
