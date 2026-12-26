import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/AppText";
import { BIAZINI_COLORS } from "@/theme/colors";

const BRAND_COLORS: Record<string, string> = {
  hyundai: "#1D4ED8",
  ford: "#1E40AF",
  fiat: "#B91C1C",
  renault: "#CA8A04",
  volkswagen: "#0369A1",
  chevrolet: "#B45309",
  toyota: "#DC2626",
  honda: "#B91C1C",
  jeep: "#3F6212",
  nissan: "#991B1B",
};

export function BrandMark({
  brand,
  size = "md",
}: {
  brand: string;
  size?: "sm" | "md" | "lg";
}) {
  const normalized = brand.trim().toLowerCase();
  const initials = normalized.startsWith("volks")
    ? "VW"
    : brand.trim().slice(0, 2).toUpperCase() || "BV";
  const accent = BRAND_COLORS[normalized] ?? BIAZINI_COLORS.primary;

  const dim = size === "sm" ? 28 : size === "lg" ? 48 : 36;
  const fontSize = size === "sm" ? 10 : size === "lg" ? 15 : 12;

  return (
    <View
      style={[
        styles.badge,
        {
          width: dim,
          height: dim,
          borderRadius: dim * 0.3,
          backgroundColor: accent,
        },
      ]}
    >
      <AppText weight="extrabold" style={[styles.text, { fontSize }]}>
        {initials}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },
});
