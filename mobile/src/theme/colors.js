export const lightTheme = {
  mode: "light",
  bgApp: "#f8fafc",
  bgCard: "#ffffff",
  bgSidebar: "#09090b",
  textSidebar: "#71717a",
  textSidebarActive: "#ffffff",
  bgSidebarActive: "#18181b",

  border: "#e4e4e7",
  borderFocus: "#18181b",

  textPrimary: "#09090b",
  textSecondary: "#27272a",
  textMuted: "#71717a",

  primary: "#18181b",
  primaryHover: "#27272a",
  primaryLight: "#f4f4f5",
  textActiveItem: "#ffffff",

  success: "#10b981",
  danger: "#ef4444",

  chartPrimary: "#6366f1",
  chartSecondary: "#0ea5e9",
  chartAccent: "#f59e0b",
  chartSuccess: "#10b981",

  status: {
    PENDING: { dot: "#d97706", bg: "#fef3c7", text: "#b45309" },
    ASSIGNED: { dot: "#2563eb", bg: "#dbeafe", text: "#1d4ed8" },
    PICKED_UP: { dot: "#0891b2", bg: "#ecfeff", text: "#155e75" },
    IN_TRANSIT: { dot: "#7c3aed", bg: "#f5f3ff", text: "#5b21b6" },
    OUT_FOR_DELIVERY: { dot: "#0d9488", bg: "#f0fdfa", text: "#115e59" },
    DELIVERED: { dot: "#16a34a", bg: "#f0fdf4", text: "#166534" },
    FAILED: { dot: "#dc2626", bg: "#fef2f2", text: "#991b1b" },
    CANCELLED: { dot: "#dc2626", bg: "#fef2f2", text: "#991b1b" },
  },
};

export const darkTheme = {
  mode: "dark",
  bgApp: "#1f1f23",
  bgCard: "#27272a",
  bgSidebar: "#09090b",
  textSidebar: "#a1a1aa",
  textSidebarActive: "#e4e4e7",
  bgSidebarActive: "#27272a",

  border: "#2d2d30",
  borderFocus: "#e4e4e7",

  textPrimary: "#f4f4f5",
  textSecondary: "#e4e4e7",
  textMuted: "#a1a1aa",

  primary: "#e4e4e7",
  primaryHover: "#f4f4f5",
  primaryLight: "rgba(228, 228, 231, 0.08)",
  textActiveItem: "#09090b",

  success: "#10b981",
  danger: "#ef4444",

  chartPrimary: "#6366f1",
  chartSecondary: "#0ea5e9",
  chartAccent: "#f59e0b",
  chartSuccess: "#10b981",

  status: {
    PENDING: { dot: "#f59e0b", bg: "rgba(245, 158, 11, 0.15)", text: "#fbbf24" },
    ASSIGNED: { dot: "#3b82f6", bg: "rgba(59, 130, 246, 0.15)", text: "#93c5fd" },
    PICKED_UP: { dot: "#06b6d4", bg: "rgba(6, 182, 212, 0.15)", text: "#67e8f9" },
    IN_TRANSIT: { dot: "#8b5cf6", bg: "rgba(139, 92, 246, 0.15)", text: "#c4b5fd" },
    OUT_FOR_DELIVERY: { dot: "#14b8a6", bg: "rgba(20, 184, 166, 0.15)", text: "#99f6e4" },
    DELIVERED: { dot: "#10b981", bg: "rgba(16, 185, 129, 0.15)", text: "#a7f3d0" },
    FAILED: { dot: "#ef4444", bg: "rgba(239, 68, 68, 0.15)", text: "#fca5a5" },
    CANCELLED: { dot: "#ef4444", bg: "rgba(239, 68, 68, 0.15)", text: "#fca5a5" },
  },
};

export const getTheme = (darkMode) => (darkMode ? darkTheme : lightTheme);
