import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBiazini } from "@/context/BiaziniContext";
import { hapticSelection } from "@/lib/haptics";
import { BIAZINI_COLORS, BIAZINI_FONTS, BIAZINI_SHADOWS } from "@/theme/colors";

function TabIcon({
  name,
  focused,
  color,
  badgeCount,
}: {
  name: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  color: string;
  badgeCount?: number;
}) {
  return (
    <View style={styles.iconWrap}>
      {focused && <View style={styles.activeIndicator} />}
      <Ionicons name={name} size={22} color={color} />
      {badgeCount && badgeCount > 0 ? (
        <View style={styles.badge}>
          <View style={styles.badgeDot} />
        </View>
      ) : null}
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { compareIds, session, leads } = useBiazini();

  const newLeadsCount = session
    ? leads.filter((l) => l.status === "novo").length
    : 0;

  const bottomPad = Math.max(insets.bottom, Platform.OS === "ios" ? 12 : 8);

  return (
    <Tabs
      screenListeners={{
        tabPress: () => hapticSelection(),
      }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: BIAZINI_COLORS.primary,
        tabBarInactiveTintColor: BIAZINI_COLORS.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: BIAZINI_COLORS.surface,
          borderTopColor: BIAZINI_COLORS.borderSubtle,
          borderTopWidth: 1,
          height: 58 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
          ...BIAZINI_SHADOWS.card,
        },
        tabBarLabelStyle: {
          fontFamily: BIAZINI_FONTS.bold,
          fontSize: 11,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Vitrine",
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name={focused ? "home" : "home-outline"}
              focused={focused}
              color={typeof color === "string" ? color : BIAZINI_COLORS.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="estoque"
        options={{
          title: "Estoque",
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name={focused ? "car-sport" : "car-sport-outline"}
              focused={focused}
              color={typeof color === "string" ? color : BIAZINI_COLORS.muted}
              badgeCount={compareIds.length}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="simular"
        options={{
          title: "Simular",
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name={focused ? "calculator" : "calculator-outline"}
              focused={focused}
              color={typeof color === "string" ? color : BIAZINI_COLORS.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="equipe"
        options={{
          title: session ? (session.role === "admin" ? "Admin" : "Balcão") : "Equipe",
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name={focused ? "person-circle" : "person-circle-outline"}
              focused={focused}
              color={typeof color === "string" ? color : BIAZINI_COLORS.muted}
              badgeCount={newLeadsCount}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
    width: 34,
    height: 26,
    position: "relative",
  },
  activeIndicator: {
    position: "absolute",
    top: -7,
    width: 22,
    height: 3,
    borderRadius: 2,
    backgroundColor: BIAZINI_COLORS.primary,
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 2,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: BIAZINI_COLORS.primary,
    borderWidth: 1.5,
    borderColor: BIAZINI_COLORS.surface,
  },
});
