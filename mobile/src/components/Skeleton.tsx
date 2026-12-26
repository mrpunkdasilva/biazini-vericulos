import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { BIAZINI_COLORS, BIAZINI_RADIUS, BIAZINI_SHADOWS } from "@/theme/colors";

function usePulseOpacity() {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return opacity;
}

export function SkeletonCard({ variant = "full" }: { variant?: "full" | "compact" }) {
  const opacity = usePulseOpacity();

  if (variant === "compact") {
    return (
      <View style={styles.compactCard}>
        <Animated.View style={[styles.compactMedia, { opacity }]} />
        <View style={styles.compactBody}>
          <Animated.View style={[styles.lineLg, { opacity }]} />
          <Animated.View style={[styles.lineSm, { opacity }]} />
          <Animated.View style={[styles.lineMd, { opacity }]} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Animated.View style={[styles.media, { opacity }]} />
      <View style={styles.body}>
        <View style={styles.row}>
          <Animated.View style={[styles.avatar, { opacity }]} />
          <View style={{ flex: 1, gap: 6 }}>
            <Animated.View style={[styles.lineLg, { opacity }]} />
            <Animated.View style={[styles.lineSm, { opacity }]} />
          </View>
        </View>
        <Animated.View style={[styles.priceBlock, { opacity }]} />
        <View style={styles.row}>
          <Animated.View style={[styles.chip, { opacity }]} />
          <Animated.View style={[styles.chip, { opacity }]} />
          <Animated.View style={[styles.chip, { opacity }]} />
        </View>
        <Animated.View style={[styles.button, { opacity }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderSubtle,
    overflow: "hidden",
    marginBottom: 16,
    ...BIAZINI_SHADOWS.card,
  },
  media: {
    height: 208,
    backgroundColor: "#E4E4E7",
  },
  body: {
    padding: 15,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#E4E4E7",
  },
  lineLg: {
    height: 15,
    width: "68%",
    borderRadius: 6,
    backgroundColor: "#E4E4E7",
  },
  lineMd: {
    height: 11,
    width: "82%",
    borderRadius: 5,
    backgroundColor: "#E4E4E7",
    marginTop: 4,
  },
  lineSm: {
    height: 11,
    width: "44%",
    borderRadius: 5,
    backgroundColor: "#E4E4E7",
  },
  priceBlock: {
    height: 60,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: "#EFEFF1",
  },
  chip: {
    height: 24,
    width: 72,
    borderRadius: BIAZINI_RADIUS.sm,
    backgroundColor: "#EFEFF1",
  },
  button: {
    height: 44,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: "#E4E4E7",
  },
  compactCard: {
    width: 268,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderSubtle,
    overflow: "hidden",
    ...BIAZINI_SHADOWS.card,
  },
  compactMedia: {
    height: 158,
    backgroundColor: "#E4E4E7",
  },
  compactBody: {
    padding: 13,
    gap: 6,
  },
});
