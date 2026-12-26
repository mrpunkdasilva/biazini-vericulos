import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/AppText";
import { BrandMark } from "@/components/BrandMark";
import { resolveVehicleImageSource } from "@/data/seed-vehicles";
import { calculateFinancingEstimate } from "@/lib/financing";
import { formatKm, formatPriceBRL } from "@/lib/format";
import { hapticImpactLight, hapticSelection } from "@/lib/haptics";
import type { Vehicle } from "@/lib/types";
import { BIAZINI_COLORS, BIAZINI_RADIUS, BIAZINI_SHADOWS } from "@/theme/colors";

interface VehicleCardProps {
  vehicle: Vehicle;
  apiBaseUrl: string;
  variant?: "full" | "compact";
  isFavorite?: boolean;
  isCompared?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
  onToggleCompare?: () => void;
}

export const VehicleCard = memo(function VehicleCard({
  vehicle,
  apiBaseUrl,
  variant = "full",
  isFavorite = false,
  isCompared = false,
  onPress,
  onToggleFavorite,
  onToggleCompare,
}: VehicleCardProps) {
  const imageSource = resolveVehicleImageSource(vehicle.images[0], apiBaseUrl);
  const estimate = calculateFinancingEstimate({
    vehiclePrice: vehicle.price,
    downPayment: Math.round(vehicle.price * 0.2),
    months: 48,
  });

  const statusLabel =
    vehicle.status === "reservado"
      ? "Reservado"
      : vehicle.status === "vendido"
      ? "Vendido"
      : vehicle.highlight || "Disponível";

  const statusBg =
    vehicle.status === "reservado"
      ? BIAZINI_COLORS.warning
      : vehicle.status === "vendido"
      ? BIAZINI_COLORS.muted
      : BIAZINI_COLORS.primary;

  if (variant === "compact") {
    return (
      <Pressable
        onPress={() => {
          hapticSelection();
          onPress();
        }}
        style={({ pressed }) => [styles.compactCard, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`${vehicle.brand} ${vehicle.model} ${vehicle.year} por ${formatPriceBRL(vehicle.price)}`}
      >
        <View style={styles.compactMedia}>
          {imageSource ? (
            <Image
              source={imageSource}
              style={styles.image}
              contentFit="cover"
              cachePolicy="memory-disk"
              recyclingKey={vehicle.id}
            />
          ) : (
            <View style={styles.placeholder}>
              <BrandMark brand={vehicle.brand} size="lg" />
            </View>
          )}
          <LinearGradient
            colors={["rgba(9,9,11,0)", "rgba(9,9,11,0.78)"]}
            style={styles.mediaGradient}
          />

          <View style={[styles.badge, { backgroundColor: statusBg }]}>
            <AppText weight="bold" style={styles.badgeText}>
              {statusLabel}
            </AppText>
          </View>

          {onToggleFavorite && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                hapticImpactLight();
                onToggleFavorite();
              }}
              style={styles.favBtnOverlay}
              hitSlop={8}
              accessibilityLabel={
                isFavorite ? "Remover dos favoritos" : "Salvar nos favoritos"
              }
            >
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={18}
                color={isFavorite ? "#EF4444" : "#FFFFFF"}
              />
            </Pressable>
          )}

          <View style={styles.compactMediaFooter}>
            <AppText weight="extrabold" style={styles.compactOverlayPrice}>
              {formatPriceBRL(vehicle.price)}
            </AppText>
            <AppText weight="semibold" style={styles.compactOverlayInstallment}>
              ~{formatPriceBRL(estimate.estimatedInstallment)}/mês
            </AppText>
          </View>
        </View>

        <View style={styles.compactBody}>
          <AppText weight="extrabold" style={styles.compactTitle} numberOfLines={1}>
            {vehicle.brand} {vehicle.model}
          </AppText>
          <AppText weight="medium" style={styles.compactSub} numberOfLines={1}>
            {vehicle.version || vehicle.category}
          </AppText>
          <View style={styles.compactMetaRow}>
            <AppText weight="semibold" style={styles.compactMeta}>
              {vehicle.year}
            </AppText>
            <View style={styles.dot} />
            <AppText weight="semibold" style={styles.compactMeta}>
              {formatKm(vehicle.km)}
            </AppText>
            <View style={styles.dot} />
            <AppText weight="semibold" style={styles.compactMeta}>
              {vehicle.transmission}
            </AppText>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => {
        hapticSelection();
        onPress();
      }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${vehicle.brand} ${vehicle.model} ${vehicle.year} por ${formatPriceBRL(vehicle.price)}`}
    >
      <View style={styles.mediaWrap}>
        {imageSource ? (
          <Image
            source={imageSource}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={vehicle.id}
          />
        ) : (
          <View style={styles.placeholder}>
            <BrandMark brand={vehicle.brand} size="lg" />
            <AppText weight="semibold" style={styles.placeholderText}>
              {vehicle.brand} · {vehicle.year}
            </AppText>
          </View>
        )}

        <LinearGradient
          colors={["rgba(9,9,11,0.18)", "rgba(9,9,11,0)", "rgba(9,9,11,0.52)"]}
          locations={[0, 0.45, 1]}
          style={styles.mediaGradient}
        />

        <View style={styles.mediaTopRow}>
          <View style={[styles.badgeStatic, { backgroundColor: statusBg }]}>
            <AppText weight="bold" style={styles.badgeText}>
              {statusLabel}
            </AppText>
          </View>

          {onToggleFavorite && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                hapticImpactLight();
                onToggleFavorite();
              }}
              style={styles.favBtn}
              hitSlop={8}
              accessibilityLabel={
                isFavorite ? "Remover dos favoritos" : "Salvar nos favoritos"
              }
            >
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={19}
                color={isFavorite ? "#EF4444" : "#FFFFFF"}
              />
            </Pressable>
          )}
        </View>

        <View style={styles.mediaBottomRow}>
          <View style={styles.categoryGlass}>
            <AppText weight="bold" style={styles.categoryGlassText}>
              {vehicle.category}
            </AppText>
          </View>
          <View style={styles.categoryGlass}>
            <AppText weight="bold" style={styles.categoryGlassText}>
              {vehicle.year}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <BrandMark brand={vehicle.brand} size="sm" />
          <View style={styles.titleCol}>
            <AppText weight="extrabold" style={styles.title} numberOfLines={1}>
              {vehicle.brand} {vehicle.model}
            </AppText>
            <AppText weight="medium" style={styles.subtitle} numberOfLines={1}>
              {vehicle.version || vehicle.category} · {vehicle.color}
            </AppText>
          </View>
        </View>

        <View style={styles.priceBox}>
          <View>
            <AppText weight="bold" style={styles.priceLabel}>
              À VISTA
            </AppText>
            <AppText weight="extrabold" style={styles.priceValue}>
              {formatPriceBRL(vehicle.price)}
            </AppText>
          </View>
          <View style={styles.installmentCol}>
            <AppText weight="bold" style={styles.installmentLabel}>
              48X (20% ENT.)
            </AppText>
            <AppText weight="extrabold" style={styles.installmentValue}>
              ~{formatPriceBRL(estimate.estimatedInstallment)}/mês
            </AppText>
          </View>
        </View>

        <View style={styles.specsRow}>
          <View style={styles.specChip}>
            <Ionicons name="speedometer-outline" size={13} color={BIAZINI_COLORS.primary} />
            <AppText weight="semibold" style={styles.specText}>
              {formatKm(vehicle.km)}
            </AppText>
          </View>
          <View style={styles.specChip}>
            <Ionicons name="cog-outline" size={13} color={BIAZINI_COLORS.primary} />
            <AppText weight="semibold" style={styles.specText}>
              {vehicle.transmission}
            </AppText>
          </View>
          <View style={styles.specChip}>
            <Ionicons name="flame-outline" size={13} color={BIAZINI_COLORS.primary} />
            <AppText weight="semibold" style={styles.specText}>
              {vehicle.fuel}
            </AppText>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => {
              hapticSelection();
              onPress();
            }}
            style={styles.primaryBtn}
          >
            <AppText weight="bold" style={styles.primaryBtnText}>
              Ver ficha e simular
            </AppText>
            <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
          </Pressable>

          {onToggleCompare && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                hapticImpactLight();
                onToggleCompare();
              }}
              style={[styles.compareBtn, isCompared && styles.compareBtnActive]}
              accessibilityLabel={
                isCompared ? "Remover da comparação" : "Adicionar à comparação"
              }
            >
              <Ionicons
                name={isCompared ? "checkmark-circle" : "git-compare-outline"}
                size={16}
                color={isCompared ? "#FFFFFF" : BIAZINI_COLORS.foreground}
              />
              <AppText
                weight="bold"
                style={[
                  styles.compareBtnText,
                  isCompared && styles.compareBtnTextActive,
                ]}
              >
                {isCompared ? "No comp." : "Comparar"}
              </AppText>
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.988 }],
  },
  card: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    overflow: "hidden",
    marginBottom: 16,
    ...BIAZINI_SHADOWS.card,
  },
  mediaWrap: {
    height: 208,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    position: "relative",
  },
  mediaGradient: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  mediaTopRow: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mediaBottomRow: {
    position: "absolute",
    bottom: 12,
    left: 12,
    flexDirection: "row",
    gap: 6,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  placeholderText: {
    color: BIAZINI_COLORS.mutedLight,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BIAZINI_RADIUS.pill,
  },
  badgeStatic: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BIAZINI_RADIUS.pill,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
  },
  favBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(9, 9, 11, 0.52)",
    alignItems: "center",
    justifyContent: "center",
  },
  favBtnOverlay: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(9, 9, 11, 0.52)",
    alignItems: "center",
    justifyContent: "center",
  },
  categoryGlass: {
    backgroundColor: "rgba(9, 9, 11, 0.62)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BIAZINI_RADIUS.sm,
  },
  categoryGlassText: {
    color: "#FFFFFF",
    fontSize: 11,
  },
  body: {
    padding: 15,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    color: BIAZINI_COLORS.foreground,
  },
  subtitle: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
    marginTop: 1,
  },
  priceBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: BIAZINI_COLORS.background,
    borderRadius: BIAZINI_RADIUS.md,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  priceLabel: {
    fontSize: 10,
    color: BIAZINI_COLORS.muted,
    letterSpacing: 0.4,
  },
  priceValue: {
    fontSize: 20,
    color: BIAZINI_COLORS.foreground,
    marginTop: 1,
  },
  installmentCol: {
    alignItems: "flex-end",
  },
  installmentLabel: {
    fontSize: 10,
    color: BIAZINI_COLORS.primary,
    letterSpacing: 0.3,
  },
  installmentValue: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
    marginTop: 2,
  },
  specsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  specChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderSubtle,
    borderRadius: BIAZINI_RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  specText: {
    fontSize: 11,
    color: BIAZINI_COLORS.foregroundSecondary,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.primary,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  compareBtn: {
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: BIAZINI_COLORS.surface,
  },
  compareBtnActive: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderColor: BIAZINI_COLORS.surfaceDark,
  },
  compareBtnText: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
  },
  compareBtnTextActive: {
    color: "#FFFFFF",
  },
  // Compact carousel card
  compactCard: {
    width: 268,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    overflow: "hidden",
    ...BIAZINI_SHADOWS.card,
  },
  compactMedia: {
    height: 158,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    position: "relative",
  },
  compactMediaFooter: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  compactOverlayPrice: {
    color: "#FFFFFF",
    fontSize: 18,
  },
  compactOverlayInstallment: {
    color: "#E4E4E7",
    fontSize: 11,
  },
  compactBody: {
    padding: 13,
    gap: 3,
  },
  compactTitle: {
    fontSize: 15,
    color: BIAZINI_COLORS.foreground,
  },
  compactSub: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
  },
  compactMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 5,
  },
  compactMeta: {
    fontSize: 11,
    color: BIAZINI_COLORS.foregroundSecondary,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: BIAZINI_COLORS.mutedLight,
  },
});
