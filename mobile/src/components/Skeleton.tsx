import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, type DimensionValue, type ViewStyle } from "react-native";
import { BIAZINI_COLORS, BIAZINI_RADIUS } from "@/theme/colors";

function usePulseOpacity() {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.92,
          duration: 620,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 620,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return opacity;
}

export function SkeletonBlock({
  width = "100%",
  height = 14,
  radius = 8,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}) {
  const opacity = usePulseOpacity();
  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: "#E4E4E7",
          opacity,
        },
        style,
      ]}
    />
  );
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

export function SkeletonSimulator() {
  const opacity = usePulseOpacity();
  return (
    <View style={styles.simWrap}>
      <Animated.View style={[styles.lineSm, { width: 150, opacity }]} />
      <View style={styles.simRow}>
        <Animated.View style={[styles.simVehicle, { opacity }]} />
        <Animated.View style={[styles.simVehicle, { opacity }]} />
      </View>
      <Animated.View style={[styles.simHero, { opacity }]} />
      <View style={styles.panelCard}>
        <Animated.View style={[styles.lineLg, { width: "55%", opacity }]} />
        <Animated.View style={[styles.inputBox, { opacity }]} />
        <View style={styles.row}>
          <Animated.View style={[styles.chipFlex, { opacity }]} />
          <Animated.View style={[styles.chipFlex, { opacity }]} />
          <Animated.View style={[styles.chipFlex, { opacity }]} />
          <Animated.View style={[styles.chipFlex, { opacity }]} />
        </View>
        <View style={styles.gridTwo}>
          <Animated.View style={[styles.gridTile, { opacity }]} />
          <Animated.View style={[styles.gridTile, { opacity }]} />
          <Animated.View style={[styles.gridTile, { opacity }]} />
          <Animated.View style={[styles.gridTile, { opacity }]} />
        </View>
      </View>
    </View>
  );
}

export function SkeletonDetail() {
  const opacity = usePulseOpacity();
  return (
    <View style={styles.detailWrap}>
      <Animated.View style={[styles.detailHero, { opacity }]} />
      <View style={styles.detailBody}>
        <View style={styles.row}>
          <Animated.View style={[styles.detailMark, { opacity }]} />
          <View style={{ flex: 1, gap: 6 }}>
            <Animated.View style={[styles.lineSm, { opacity }]} />
            <Animated.View style={[styles.lineLg, { width: "78%", height: 20, opacity }]} />
            <Animated.View style={[styles.lineSm, { width: "48%", opacity }]} />
          </View>
        </View>
        <Animated.View style={[styles.detailFinance, { opacity }]} />
        <View style={styles.gridThree}>
          <Animated.View style={[styles.specSkeleton, { opacity }]} />
          <Animated.View style={[styles.specSkeleton, { opacity }]} />
          <Animated.View style={[styles.specSkeleton, { opacity }]} />
          <Animated.View style={[styles.specSkeleton, { opacity }]} />
          <Animated.View style={[styles.specSkeleton, { opacity }]} />
          <Animated.View style={[styles.specSkeleton, { opacity }]} />
        </View>
        <Animated.View style={[styles.detailCard, { opacity }]} />
      </View>
    </View>
  );
}

export function SkeletonTeamRow() {
  const opacity = usePulseOpacity();
  return (
    <View style={styles.teamCard}>
      <View style={styles.row}>
        <Animated.View style={[styles.teamThumb, { opacity }]} />
        <View style={{ flex: 1, gap: 6 }}>
          <Animated.View style={[styles.lineLg, { opacity }]} />
          <Animated.View style={[styles.lineSm, { width: "60%", opacity }]} />
          <Animated.View style={[styles.lineSm, { width: "45%", opacity }]} />
        </View>
      </View>
      <View style={styles.row}>
        <Animated.View style={[styles.chipFlex, { opacity }]} />
        <Animated.View style={[styles.chipFlex, { opacity }]} />
        <Animated.View style={[styles.chipFlex, { opacity }]} />
      </View>
    </View>
  );
}

export function SkeletonKpiGrid() {
  const opacity = usePulseOpacity();
  return (
    <View style={styles.kpiGrid}>
      <Animated.View style={[styles.kpiDarkSkeleton, { opacity }]} />
      <View style={styles.kpiRightCol}>
        <Animated.View style={[styles.kpiSmallSkeleton, { opacity }]} />
        <Animated.View style={[styles.kpiSmallSkeleton, { opacity }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    overflow: "hidden",
    marginBottom: 16,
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
    gap: 8,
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
  chipFlex: {
    flex: 1,
    height: 32,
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
    borderColor: BIAZINI_COLORS.border,
    overflow: "hidden",
  },
  compactMedia: {
    height: 158,
    backgroundColor: "#E4E4E7",
  },
  compactBody: {
    padding: 13,
    gap: 6,
  },
  // Simulator
  simWrap: {
    gap: 14,
  },
  simRow: {
    flexDirection: "row",
    gap: 10,
  },
  simVehicle: {
    width: 154,
    height: 126,
    borderRadius: BIAZINI_RADIUS.lg,
    backgroundColor: "#E4E4E7",
  },
  simHero: {
    height: 132,
    borderRadius: BIAZINI_RADIUS.xl,
    backgroundColor: "#D4D4D8",
  },
  panelCard: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    padding: 16,
    gap: 12,
  },
  inputBox: {
    height: 46,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: "#EFEFF1",
  },
  gridTwo: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  gridTile: {
    width: "48.5%",
    flexGrow: 1,
    height: 68,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: "#EFEFF1",
  },
  // Detail
  detailWrap: {
    flex: 1,
  },
  detailHero: {
    height: 292,
    backgroundColor: "#D4D4D8",
  },
  detailBody: {
    padding: 16,
    gap: 14,
  },
  detailMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#E4E4E7",
  },
  detailFinance: {
    height: 118,
    borderRadius: BIAZINI_RADIUS.xl,
    backgroundColor: "#D4D4D8",
  },
  gridThree: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  specSkeleton: {
    width: "31.5%",
    flexGrow: 1,
    height: 68,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: "#E4E4E7",
  },
  detailCard: {
    height: 98,
    borderRadius: BIAZINI_RADIUS.xl,
    backgroundColor: "#E4E4E7",
  },
  // Team
  teamCard: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    padding: 12,
    gap: 10,
  },
  teamThumb: {
    width: 68,
    height: 52,
    borderRadius: 10,
    backgroundColor: "#E4E4E7",
  },
  kpiGrid: {
    flexDirection: "row",
    gap: 10,
  },
  kpiDarkSkeleton: {
    flex: 1.5,
    height: 112,
    borderRadius: BIAZINI_RADIUS.lg,
    backgroundColor: "#D4D4D8",
  },
  kpiRightCol: {
    flex: 1,
    gap: 8,
  },
  kpiSmallSkeleton: {
    flex: 1,
    height: 52,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: "#E4E4E7",
  },
});
