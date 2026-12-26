import React, { useMemo, useState } from "react";
import {
  Linking,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/AppText";
import { BrandMark } from "@/components/BrandMark";
import { SkeletonDetail } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { VehicleCard } from "@/components/VehicleCard";
import { useBiazini } from "@/context/BiaziniContext";
import { resolveVehicleImageSource } from "@/data/seed-vehicles";
import { calculateFinancingEstimate, type FinancingTerm } from "@/lib/financing";
import { formatKm, formatPriceBRL } from "@/lib/format";
import { hapticImpactLight, hapticSelection } from "@/lib/haptics";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { BIAZINI_COLORS, BIAZINI_RADIUS, BIAZINI_SHADOWS } from "@/theme/colors";

const QUICK_TERMS: FinancingTerm[] = [24, 36, 48, 60];

export default function VehicleDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { vehicles, apiBaseUrl, loadingVehicles, toggleFavorite, isFavorite } = useBiazini();

  const [photoIndex, setPhotoIndex] = useState(0);
  const [selectedTerm, setSelectedTerm] = useState<FinancingTerm>(48);

  const vehicle = vehicles.find((v) => v.slug === slug);

  const similarVehicles = useMemo(() => {
    if (!vehicle) return [];
    return vehicles
      .filter((v) => v.id !== vehicle.id && v.status !== "vendido")
      .sort((a, b) => {
        const aScore = a.category === vehicle.category ? 0 : 1;
        const bScore = b.category === vehicle.category ? 0 : 1;
        return aScore - bScore;
      })
      .slice(0, 4);
  }, [vehicles, vehicle]);

  if (!vehicle && loadingVehicles) {
    return (
      <ScrollView style={styles.root}>
        <SkeletonDetail />
      </ScrollView>
    );
  }

  if (!vehicle) {
    return (
      <View style={[styles.notFound, { paddingTop: insets.top }]}>
        <Ionicons name="car-outline" size={40} color={BIAZINI_COLORS.mutedLight} />
        <AppText weight="extrabold" style={styles.notFoundTitle}>
          Veículo não encontrado
        </AppText>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <AppText weight="bold" style={styles.backBtnText}>
            Voltar ao estoque
          </AppText>
        </Pressable>
      </View>
    );
  }

  const downPayment = Math.round(vehicle.price * 0.2);
  const estimate = calculateFinancingEstimate({
    vehiclePrice: vehicle.price,
    downPayment,
    months: selectedTerm,
  });

  const fav = isFavorite(vehicle.id);
  const images = vehicle.images.length > 0 ? vehicle.images : [""];

  function onGalleryScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const idx = Math.round(e.nativeEvent.contentOffset.x / Math.max(width, 1));
    if (idx !== photoIndex && idx >= 0 && idx < images.length) {
      setPhotoIndex(idx);
    }
  }

  function handleFav() {
    if (!vehicle) return;
    hapticImpactLight();
    const added = toggleFavorite(vehicle.id);
    showToast(
      added ? "Veículo salvo nos favoritos." : "Removido dos favoritos.",
      added ? "success" : "default"
    );
  }

  async function handleWhatsApp() {
    if (!vehicle) return;
    hapticImpactLight();
    const msg = `Olá, Biazini Veículos! Tenho interesse no ${vehicle.brand} ${vehicle.model} (${vehicle.year}) de ${formatPriceBRL(vehicle.price)}.`;
    await Linking.openURL(buildWhatsAppUrl(msg));
  }

  async function handleShare() {
    if (!vehicle) return;
    hapticSelection();
    await Share.share({
      message: `${vehicle.brand} ${vehicle.model} ${vehicle.version} (${vehicle.year}) por ${formatPriceBRL(vehicle.price)} na Biazini Veículos — Franco da Rocha, SP`,
    });
  }

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 112 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-bleed Responsive Gallery */}
        <View style={styles.galleryWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onGalleryScroll}
          >
            {images.map((img, idx) => {
              const source = resolveVehicleImageSource(img, apiBaseUrl);
              return (
                <View key={`${img}-${idx}`} style={[styles.slide, { width }]}>
                  {source ? (
                    <Image
                      source={source}
                      style={styles.image}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                    />
                  ) : (
                    <View style={styles.placeholder}>
                      <BrandMark brand={vehicle.brand} size="lg" />
                      <AppText weight="bold" style={styles.placeholderText}>
                        {vehicle.brand} {vehicle.model}
                      </AppText>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>

          <LinearGradient
            colors={["rgba(9,9,11,0.58)", "rgba(9,9,11,0)"]}
            style={styles.topGradient}
            pointerEvents="none"
          />

          {/* Floating Overlay Header */}
          <View style={[styles.overlayHeader, { top: insets.top + 8 }]}>
            <Pressable
              onPress={() => {
                hapticSelection();
                router.back();
              }}
              style={styles.overlayBtn}
              accessibilityLabel="Voltar"
            >
              <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
            </Pressable>

            <View style={styles.overlayRight}>
              <Pressable
                onPress={handleFav}
                style={styles.overlayBtn}
                accessibilityLabel={
                  fav ? "Remover dos favoritos" : "Salvar nos favoritos"
                }
              >
                <Ionicons
                  name={fav ? "heart" : "heart-outline"}
                  size={20}
                  color={fav ? "#EF4444" : "#FFFFFF"}
                />
              </Pressable>
              <Pressable
                onPress={handleShare}
                style={styles.overlayBtn}
                accessibilityLabel="Compartilhar"
              >
                <Ionicons name="share-outline" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          {/* Status & pagination */}
          <View style={styles.galleryBottom}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    vehicle.status === "reservado"
                      ? BIAZINI_COLORS.warning
                      : vehicle.status === "vendido"
                      ? BIAZINI_COLORS.muted
                      : BIAZINI_COLORS.success,
                },
              ]}
            >
              <AppText weight="bold" style={styles.statusText}>
                {vehicle.status === "reservado"
                  ? "Reservado"
                  : vehicle.status === "vendido"
                  ? "Vendido"
                  : "Disponível"}
              </AppText>
            </View>

            {images.length > 1 && (
              <View style={styles.counterPill}>
                <AppText weight="bold" style={styles.counterText}>
                  {photoIndex + 1} / {images.length}
                </AppText>
              </View>
            )}
          </View>
        </View>

        <View style={styles.body}>
          {/* Vehicle Title */}
          <View style={styles.titleBlock}>
            <BrandMark brand={vehicle.brand} size="md" />
            <View style={{ flex: 1 }}>
              <AppText weight="bold" style={styles.categoryTag}>
                {vehicle.category} · {vehicle.year}
              </AppText>
              <AppText weight="extrabold" style={styles.title}>
                {vehicle.brand} {vehicle.model}
              </AppText>
              <AppText weight="medium" style={styles.subtitle}>
                {vehicle.version}
              </AppText>
            </View>
          </View>

          {/* Interactive Parcela Preview */}
          <LinearGradient
            colors={["#09090B", "#18181B"]}
            style={styles.financeCard}
          >
            <View style={styles.financeTop}>
              <View>
                <AppText weight="bold" style={styles.financeLabel}>
                  PARCELA ESTIMADA ({selectedTerm}X)
                </AppText>
                <AppText weight="extrabold" style={styles.financeValue}>
                  ~{formatPriceBRL(estimate.estimatedInstallment)}/mês
                </AppText>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <AppText weight="bold" style={styles.financeSubLabel}>
                  ENTRADA 20%
                </AppText>
                <AppText weight="bold" style={styles.financeSubValue}>
                  {formatPriceBRL(downPayment)}
                </AppText>
              </View>
            </View>

            <View style={styles.termChips}>
              {QUICK_TERMS.map((term) => {
                const active = selectedTerm === term;
                return (
                  <Pressable
                    key={term}
                    onPress={() => {
                      hapticSelection();
                      setSelectedTerm(term);
                    }}
                    style={[styles.termChip, active && styles.termChipActive]}
                  >
                    <AppText
                      weight="bold"
                      style={[
                        styles.termChipText,
                        active && styles.termChipTextActive,
                      ]}
                    >
                      {term}x
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </LinearGradient>

          {/* Specs Grid */}
          <View style={styles.specsGrid}>
            <SpecTile icon="calendar-outline" label="Ano" value={vehicle.year} />
            <SpecTile
              icon="speedometer-outline"
              label="Quilometragem"
              value={formatKm(vehicle.km)}
            />
            <SpecTile
              icon="cog-outline"
              label="Câmbio"
              value={vehicle.transmission}
            />
            <SpecTile icon="flame-outline" label="Combustível" value={vehicle.fuel} />
            <SpecTile
              icon="color-palette-outline"
              label="Cor"
              value={vehicle.color}
            />
            <SpecTile
              icon="pricetag-outline"
              label="Categoria"
              value={vehicle.category}
            />
          </View>

          <View style={styles.card}>
            <AppText weight="extrabold" style={styles.cardTitle}>
              Sobre o veículo
            </AppText>
            <AppText style={styles.description}>{vehicle.description}</AppText>
          </View>

          {vehicle.features.length > 0 && (
            <View style={styles.card}>
              <AppText weight="extrabold" style={styles.cardTitle}>
                Opcionais e diferenciais
              </AppText>
              <View style={styles.featuresWrap}>
                {vehicle.features.map((feat) => (
                  <View key={feat} style={styles.featurePill}>
                    <Ionicons
                      name="checkmark-circle"
                      size={15}
                      color={BIAZINI_COLORS.success}
                    />
                    <AppText weight="semibold" style={styles.featureText}>
                      {feat}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Similar Vehicles */}
        {similarVehicles.length > 0 && (
          <View style={styles.similarSection}>
            <AppText weight="extrabold" style={styles.similarTitle}>
              Outros seminovos no pátio
            </AppText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={280}
              decelerationRate="fast"
              contentContainerStyle={styles.similarRow}
            >
              {similarVehicles.map((sim) => (
                <VehicleCard
                  key={sim.id}
                  variant="compact"
                  vehicle={sim}
                  apiBaseUrl={apiBaseUrl}
                  isFavorite={isFavorite(sim.id)}
                  onToggleFavorite={() => {
                    const added = toggleFavorite(sim.id);
                    showToast(
                      added ? "Salvo nos favoritos." : "Removido dos favoritos.",
                      added ? "success" : "default"
                    );
                  }}
                  onPress={() => router.replace(`/veiculo/${sim.slug}`)}
                />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {/* Sticky Bottom Conversion Bar */}
      <View style={[styles.stickyBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.stickyPriceCol}>
          <AppText weight="bold" style={styles.stickyPriceLabel}>
            À VISTA
          </AppText>
          <AppText weight="extrabold" style={styles.stickyPriceValue}>
            {formatPriceBRL(vehicle.price)}
          </AppText>
        </View>
        <View style={styles.stickyActions}>
          <Pressable
            onPress={() => {
              hapticSelection();
              router.push({ pathname: "/simular", params: { slug: vehicle.slug } });
            }}
            style={styles.stickySimBtn}
          >
            <Ionicons name="calculator-outline" size={16} color={BIAZINI_COLORS.foreground} />
            <AppText weight="bold" style={styles.stickySimText}>
              Simular
            </AppText>
          </Pressable>
          <Pressable onPress={handleWhatsApp} style={styles.stickyWaBtn}>
            <Ionicons name="logo-whatsapp" size={17} color="#FFFFFF" />
            <AppText weight="bold" style={styles.stickyWaText}>
              WhatsApp
            </AppText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function SpecTile({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.specBox}>
      <Ionicons name={icon} size={16} color={BIAZINI_COLORS.primary} />
      <AppText weight="medium" style={styles.specLabel}>
        {label}
      </AppText>
      <AppText weight="extrabold" style={styles.specValue} numberOfLines={1}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.background,
  },
  container: {
    flex: 1,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  notFoundTitle: {
    fontSize: 18,
    color: BIAZINI_COLORS.foreground,
  },
  backBtn: {
    backgroundColor: BIAZINI_COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: BIAZINI_RADIUS.md,
  },
  backBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  galleryWrap: {
    height: 292,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    position: "relative",
  },
  slide: {
    height: 292,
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
    fontSize: 13,
  },
  topGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 110,
  },
  overlayHeader: {
    position: "absolute",
    left: 14,
    right: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  overlayRight: {
    flexDirection: "row",
    gap: 8,
  },
  overlayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(9,9,11,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  galleryBottom: {
    position: "absolute",
    bottom: 14,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: BIAZINI_RADIUS.pill,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 11,
  },
  counterPill: {
    backgroundColor: "rgba(9,9,11,0.65)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BIAZINI_RADIUS.pill,
  },
  counterText: {
    color: "#FFFFFF",
    fontSize: 11,
  },
  body: {
    padding: 16,
    gap: 14,
  },
  titleBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  categoryTag: {
    fontSize: 11,
    color: BIAZINI_COLORS.primary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 23,
    color: BIAZINI_COLORS.foreground,
  },
  subtitle: {
    fontSize: 13,
    color: BIAZINI_COLORS.muted,
    marginTop: 1,
  },
  financeCard: {
    borderRadius: BIAZINI_RADIUS.xl,
    padding: 16,
    gap: 14,
  },
  financeTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  financeLabel: {
    color: "#FCA5A5",
    fontSize: 10,
    letterSpacing: 0.4,
  },
  financeValue: {
    color: "#FFFFFF",
    fontSize: 23,
    marginTop: 2,
  },
  financeSubLabel: {
    color: "#A1A1AA",
    fontSize: 10,
  },
  financeSubValue: {
    color: "#FFFFFF",
    fontSize: 14,
    marginTop: 2,
  },
  termChips: {
    flexDirection: "row",
    gap: 8,
  },
  termChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: BIAZINI_RADIUS.sm,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
  },
  termChipActive: {
    backgroundColor: BIAZINI_COLORS.primary,
  },
  termChipText: {
    color: "#E4E4E7",
    fontSize: 12,
  },
  termChipTextActive: {
    color: "#FFFFFF",
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  specBox: {
    width: "31.5%",
    flexGrow: 1,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderSubtle,
    padding: 11,
    gap: 3,
  },
  specLabel: {
    fontSize: 10,
    color: BIAZINI_COLORS.muted,
    marginTop: 2,
  },
  specValue: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
  },
  card: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderSubtle,
    padding: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    color: BIAZINI_COLORS.foreground,
  },
  description: {
    fontSize: 14,
    color: BIAZINI_COLORS.muted,
    lineHeight: 21,
  },
  featuresWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: BIAZINI_COLORS.background,
    borderRadius: BIAZINI_RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  featureText: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
  },
  similarSection: {
    marginTop: 8,
    gap: 12,
  },
  similarTitle: {
    fontSize: 17,
    color: BIAZINI_COLORS.foreground,
    paddingHorizontal: 16,
  },
  similarRow: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 8,
  },
  stickyBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: BIAZINI_COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: BIAZINI_COLORS.border,
    paddingTop: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    ...BIAZINI_SHADOWS.floating,
  },
  stickyPriceCol: {
    minWidth: 105,
  },
  stickyPriceLabel: {
    fontSize: 10,
    color: BIAZINI_COLORS.muted,
  },
  stickyPriceValue: {
    fontSize: 18,
    color: BIAZINI_COLORS.foreground,
  },
  stickyActions: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-end",
  },
  stickySimBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
  },
  stickySimText: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
  },
  stickyWaBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: BIAZINI_COLORS.whatsapp,
  },
  stickyWaText: {
    fontSize: 13,
    color: "#FFFFFF",
  },
});
