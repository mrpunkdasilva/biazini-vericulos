import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/AppText";
import { BrandMark } from "@/components/BrandMark";
import { resolveVehicleImageSource } from "@/data/seed-vehicles";
import { extractModelYear, getBestComparisonStats } from "@/lib/catalog";
import { calculateFinancingEstimate } from "@/lib/financing";
import { formatKm, formatPriceBRL } from "@/lib/format";
import { hapticImpactLight } from "@/lib/haptics";
import type { Vehicle } from "@/lib/types";
import { BIAZINI_COLORS, BIAZINI_RADIUS } from "@/theme/colors";

interface CompareModalProps {
  visible: boolean;
  vehicles: Vehicle[];
  apiBaseUrl: string;
  onClose: () => void;
  onClear: () => void;
  onRemove: (id: string) => void;
  onOpenVehicle: (slug: string) => void;
}

export function CompareModal({
  visible,
  vehicles,
  apiBaseUrl,
  onClose,
  onClear,
  onRemove,
  onOpenVehicle,
}: CompareModalProps) {
  const best = getBestComparisonStats(vehicles);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <AppText weight="extrabold" style={styles.title}>
              Comparador lado a lado
            </AppText>
            <AppText weight="medium" style={styles.subtitle}>
              {vehicles.length} de 3 veículos selecionados
            </AppText>
          </View>
          <View style={styles.headerActions}>
            {vehicles.length > 0 && (
              <Pressable onPress={onClear} hitSlop={8}>
                <AppText weight="bold" style={styles.clearText}>
                  Limpar
                </AppText>
              </Pressable>
            )}
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={20} color={BIAZINI_COLORS.foreground} />
            </Pressable>
          </View>
        </View>

        {vehicles.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="git-compare-outline" size={38} color={BIAZINI_COLORS.mutedLight} />
            <AppText weight="bold" style={styles.emptyTitle}>
              Nenhum carro para comparar
            </AppText>
            <AppText style={styles.emptySub}>
              Toque em Comparar nos cards do estoque para analisar até 3 seminovos.
            </AppText>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollBody}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.columnsRow}
            >
              {vehicles.map((v) => {
                const img = resolveVehicleImageSource(v.images[0], apiBaseUrl);
                const est = calculateFinancingEstimate({
                  vehiclePrice: v.price,
                  downPayment: Math.round(v.price * 0.2),
                  months: 48,
                });
                const isBestPrice = best.lowestPrice === v.price;
                const isBestKm = best.lowestKm === v.km;
                const isNewest = best.newestYear === extractModelYear(v.year);

                return (
                  <View key={v.id} style={styles.colCard}>
                    <View style={styles.colMedia}>
                      {img ? (
                        <Image source={img} style={styles.colImg} contentFit="cover" />
                      ) : (
                        <View style={styles.colPlaceholder}>
                          <BrandMark brand={v.brand} size="md" />
                        </View>
                      )}
                      <Pressable
                        onPress={() => {
                          hapticImpactLight();
                          onRemove(v.id);
                        }}
                        style={styles.removeBtn}
                        accessibilityLabel={`Remover ${v.brand} ${v.model}`}
                      >
                        <Ionicons name="close" size={14} color="#FFFFFF" />
                      </Pressable>
                    </View>

                    <View style={styles.colHeader}>
                      <AppText weight="extrabold" style={styles.colTitle} numberOfLines={1}>
                        {v.brand} {v.model}
                      </AppText>
                      <AppText style={styles.colVersion} numberOfLines={1}>
                        {v.version || v.category}
                      </AppText>
                    </View>

                    <View style={styles.specList}>
                      <SpecRow
                        label="Preço"
                        value={formatPriceBRL(v.price)}
                        highlight={isBestPrice}
                      />
                      <SpecRow
                        label="48x (20% ent.)"
                        value={`~${formatPriceBRL(est.estimatedInstallment)}/mês`}
                      />
                      <SpecRow
                        label="Ano"
                        value={v.year}
                        highlight={isNewest}
                      />
                      <SpecRow
                        label="Km"
                        value={formatKm(v.km)}
                        highlight={isBestKm}
                      />
                      <SpecRow label="Câmbio" value={v.transmission} />
                      <SpecRow label="Combustível" value={v.fuel} />
                      <SpecRow label="Cor" value={v.color} />
                      <SpecRow label="Categoria" value={v.category} />
                    </View>

                    <Pressable
                      onPress={() => {
                        onClose();
                        onOpenVehicle(v.slug);
                      }}
                      style={styles.openBtn}
                    >
                      <AppText weight="bold" style={styles.openBtnText}>
                        Ver detalhes
                      </AppText>
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.legend}>
              <View style={styles.legendDot} />
              <AppText style={styles.legendText}>
                Destaques em verde indicam a melhor condição entre os carros selecionados.
              </AppText>
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

function SpecRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.specRow, highlight && styles.specRowHighlight]}>
      <AppText weight="medium" style={styles.specLabel}>
        {label}
      </AppText>
      <AppText
        weight="bold"
        style={[styles.specValue, highlight && styles.specValueHighlight]}
      >
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: BIAZINI_COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: BIAZINI_COLORS.border,
  },
  title: {
    fontSize: 18,
    color: BIAZINI_COLORS.foreground,
  },
  subtitle: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  clearText: {
    fontSize: 13,
    color: BIAZINI_COLORS.primary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BIAZINI_COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    color: BIAZINI_COLORS.foreground,
  },
  emptySub: {
    fontSize: 13,
    color: BIAZINI_COLORS.muted,
    textAlign: "center",
  },
  scrollBody: {
    padding: 16,
    gap: 14,
  },
  columnsRow: {
    gap: 12,
    paddingBottom: 6,
  },
  colCard: {
    width: 232,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    overflow: "hidden",
  },
  colMedia: {
    height: 136,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    position: "relative",
  },
  colImg: {
    width: "100%",
    height: "100%",
  },
  colPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  removeBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(9,9,11,0.68)",
    alignItems: "center",
    justifyContent: "center",
  },
  colHeader: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: BIAZINI_COLORS.borderSubtle,
  },
  colTitle: {
    fontSize: 15,
    color: BIAZINI_COLORS.foreground,
  },
  colVersion: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
    marginTop: 1,
  },
  specList: {
    padding: 10,
    gap: 6,
  },
  specRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
  },
  specRowHighlight: {
    backgroundColor: BIAZINI_COLORS.successSoft,
  },
  specLabel: {
    fontSize: 11,
    color: BIAZINI_COLORS.muted,
  },
  specValue: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
  },
  specValueHighlight: {
    color: BIAZINI_COLORS.successDark,
  },
  openBtn: {
    margin: 12,
    marginTop: 4,
    backgroundColor: BIAZINI_COLORS.primary,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 11,
    alignItems: "center",
  },
  openBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderSubtle,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BIAZINI_COLORS.success,
  },
  legendText: {
    flex: 1,
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
  },
});
