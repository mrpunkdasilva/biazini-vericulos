import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/AppText";
import { CompareModal } from "@/components/CompareModal";
import { SkeletonCard } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { VehicleCard } from "@/components/VehicleCard";
import { useBiazini } from "@/context/BiaziniContext";
import {
  type CatalogFilters,
  countActiveAdvancedFilters,
  DEFAULT_CATALOG_FILTERS,
  filterAndSortVehicles,
  type PriceRangeKey,
  type SortOption,
} from "@/lib/catalog";
import { hapticImpactLight, hapticSelection } from "@/lib/haptics";
import type {
  VehicleCategory,
  VehicleFuel,
  VehicleTransmission,
} from "@/lib/types";
import {
  BIAZINI_COLORS,
  BIAZINI_FONTS,
  BIAZINI_RADIUS,
  BIAZINI_SHADOWS,
} from "@/theme/colors";

const CATEGORIES: Array<"Todas" | VehicleCategory> = [
  "Todas",
  "Hatch",
  "Sedan",
  "SUV",
  "Utilitário",
];

const PRICE_RANGES: Array<{ id: PriceRangeKey; label: string }> = [
  { id: "all", label: "Qualquer valor" },
  { id: "up-to-55k", label: "Até R$ 55 mil" },
  { id: "55k-to-80k", label: "R$ 55k a 80k" },
  { id: "above-80k", label: "Acima de R$ 80k" },
];

const TRANSMISSIONS: Array<"Todos" | VehicleTransmission> = [
  "Todos",
  "Manual",
  "Automático",
];

const FUELS: Array<"Todos" | VehicleFuel> = [
  "Todos",
  "Flex",
  "Gasolina",
  "Diesel",
  "Elétrico",
];

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: "featured", label: "Destaques" },
  { id: "price-asc", label: "Menor preço" },
  { id: "price-desc", label: "Maior preço" },
  { id: "km-asc", label: "Menor km" },
  { id: "year-desc", label: "Mais novos" },
];

export default function EstoqueScreen() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const {
    vehicles,
    loadingVehicles,
    apiBaseUrl,
    compareIds,
    favoriteIds,
    pendingCatalogPreset,
    setPendingCatalogPreset,
    toggleCompare,
    clearCompare,
    toggleFavorite,
    isFavorite,
    refreshData,
  } = useBiazini();

  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_CATALOG_FILTERS);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Consume navigation presets coming from Vitrine
  useEffect(() => {
    if (!pendingCatalogPreset) return;
    setFilters({
      ...DEFAULT_CATALOG_FILTERS,
      ...pendingCatalogPreset,
    });
    setPendingCatalogPreset(null);
  }, [pendingCatalogPreset, setPendingCatalogPreset]);

  const availableBrands = useMemo(() => {
    const active = vehicles.filter((v) => v.status !== "vendido");
    return ["Todas", ...Array.from(new Set(active.map((v) => v.brand))).sort()];
  }, [vehicles]);

  const filtered = useMemo(
    () => filterAndSortVehicles(vehicles, filters, favoriteIds),
    [vehicles, filters, favoriteIds]
  );

  const comparedVehicles = useMemo(
    () =>
      vehicles.filter(
        (v) => v.status !== "vendido" && compareIds.includes(v.id)
      ),
    [vehicles, compareIds]
  );

  const activeFilterCount = countActiveAdvancedFilters(filters);

  const removableChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];
    if (filters.onlyFavorites) {
      chips.push({
        key: "fav",
        label: "Favoritos",
        onRemove: () => setFilters((p) => ({ ...p, onlyFavorites: false })),
      });
    }
    if (filters.brand !== "Todas") {
      chips.push({
        key: "brand",
        label: `Marca: ${filters.brand}`,
        onRemove: () => setFilters((p) => ({ ...p, brand: "Todas" })),
      });
    }
    if (filters.category !== "Todas") {
      chips.push({
        key: "cat",
        label: filters.category,
        onRemove: () => setFilters((p) => ({ ...p, category: "Todas" })),
      });
    }
    if (filters.priceRange !== "all") {
      const label =
        PRICE_RANGES.find((r) => r.id === filters.priceRange)?.label ?? filters.priceRange;
      chips.push({
        key: "price",
        label,
        onRemove: () => setFilters((p) => ({ ...p, priceRange: "all" })),
      });
    }
    if (filters.transmission !== "Todos") {
      chips.push({
        key: "tr",
        label: filters.transmission,
        onRemove: () => setFilters((p) => ({ ...p, transmission: "Todos" })),
      });
    }
    if (filters.fuel !== "Todos") {
      chips.push({
        key: "fuel",
        label: filters.fuel,
        onRemove: () => setFilters((p) => ({ ...p, fuel: "Todos" })),
      });
    }
    if (filters.sortBy !== "featured") {
      const label = SORT_OPTIONS.find((s) => s.id === filters.sortBy)?.label ?? "";
      chips.push({
        key: "sort",
        label: `Ordem: ${label}`,
        onRemove: () => setFilters((p) => ({ ...p, sortBy: "featured" })),
      });
    }
    return chips;
  }, [filters]);

  const handleToggleFav = useCallback(
    (id: string) => {
      const added = toggleFavorite(id);
      showToast(
        added ? "Salvo nos favoritos." : "Removido dos favoritos.",
        added ? "success" : "default"
      );
    },
    [showToast, toggleFavorite]
  );

  const handleToggleCompare = useCallback(
    (id: string) => {
      const res = toggleCompare(id);
      if (res.limitReached) {
        showToast("Limite de 3 veículos no comparador.", "warning");
        return;
      }
      showToast(
        res.added ? "Adicionado ao comparador." : "Removido do comparador.",
        "default"
      );
    },
    [showToast, toggleCompare]
  );

  const keyExtractor = useCallback((item: (typeof filtered)[number]) => item.id, []);

  const renderVehicleItem = useCallback(
    ({ item: vehicle }: { item: (typeof filtered)[number] }) => (
      <VehicleCard
        vehicle={vehicle}
        apiBaseUrl={apiBaseUrl}
        isFavorite={isFavorite(vehicle.id)}
        isCompared={compareIds.includes(vehicle.id)}
        onToggleFavorite={() => handleToggleFav(vehicle.id)}
        onToggleCompare={() => handleToggleCompare(vehicle.id)}
        onPress={() => router.push(`/veiculo/${vehicle.slug}`)}
      />
    ),
    [apiBaseUrl, compareIds, handleToggleCompare, handleToggleFav, isFavorite]
  );

  function resetFilters() {
    hapticSelection();
    setFilters(DEFAULT_CATALOG_FILTERS);
  }

  return (
    <View style={styles.root}>
      {/* Sticky App Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerTop}>
          <View>
            <AppText weight="extrabold" style={styles.headerTitle}>
              Estoque Biazini
            </AppText>
            <AppText weight="medium" style={styles.headerSub}>
              {filtered.length}{" "}
              {filtered.length === 1 ? "veículo encontrado" : "veículos encontrados"}
            </AppText>
          </View>

          <Pressable
            onPress={() => {
              hapticImpactLight();
              setFilterSheetOpen(true);
            }}
            style={styles.filterBtn}
          >
            <Ionicons name="options-outline" size={18} color="#FFFFFF" />
            <AppText weight="bold" style={styles.filterBtnText}>
              Filtros
            </AppText>
            {activeFilterCount > 0 && (
              <View style={styles.filterCount}>
                <AppText weight="extrabold" style={styles.filterCountText}>
                  {activeFilterCount}
                </AppText>
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={17} color={BIAZINI_COLORS.muted} />
          <TextInput
            style={styles.searchInput}
            value={filters.search}
            onChangeText={(text) => setFilters((prev) => ({ ...prev, search: text }))}
            placeholder="Marca, modelo, versão ou ano..."
            placeholderTextColor={BIAZINI_COLORS.mutedLight}
          />
          {filters.search.length > 0 && (
            <Pressable
              onPress={() => setFilters((prev) => ({ ...prev, search: "" }))}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={18} color={BIAZINI_COLORS.muted} />
            </Pressable>
          )}
        </View>

        {/* Quick Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickChips}
        >
          <Pressable
            onPress={() => {
              hapticSelection();
              setFilters((prev) => ({
                ...prev,
                onlyFavorites: !prev.onlyFavorites,
              }));
            }}
            style={[
              styles.qChip,
              filters.onlyFavorites && styles.qChipFavActive,
            ]}
          >
            <Ionicons
              name={filters.onlyFavorites ? "heart" : "heart-outline"}
              size={13}
              color={filters.onlyFavorites ? "#FFFFFF" : "#FCA5A5"}
            />
            <AppText
              weight="bold"
              style={[
                styles.qChipText,
                filters.onlyFavorites && styles.qChipTextActive,
              ]}
            >
              Favoritos ({favoriteIds.length})
            </AppText>
          </Pressable>

          {CATEGORIES.map((cat) => {
            const active = filters.category === cat && !filters.onlyFavorites;
            return (
              <Pressable
                key={cat}
                onPress={() => {
                  hapticSelection();
                  setFilters((prev) => ({ ...prev, category: cat, onlyFavorites: false }));
                }}
                style={[styles.qChip, active && styles.qChipActive]}
              >
                <AppText
                  weight="bold"
                  style={[styles.qChipText, active && styles.qChipTextActive]}
                >
                  {cat}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        style={styles.container}
        contentContainerStyle={styles.listContent}
        data={loadingVehicles && vehicles.length === 0 ? [] : filtered}
        keyExtractor={keyExtractor}
        renderItem={renderVehicleItem}
        keyboardDismissMode="on-drag"
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews={Platform.OS === "android"}
        refreshControl={
          <RefreshControl
            refreshing={loadingVehicles}
            onRefresh={() => void refreshData()}
            tintColor={BIAZINI_COLORS.primary}
          />
        }
        ListHeaderComponent={
          removableChips.length > 0 || filters.search.trim().length > 0 ? (
            <View style={styles.activeBarWrap}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.activeChipsRow}
              >
                {removableChips.map((chip) => (
                  <Pressable
                    key={chip.key}
                    onPress={() => {
                      hapticSelection();
                      chip.onRemove();
                    }}
                    style={styles.removableChip}
                  >
                    <AppText weight="bold" style={styles.removableChipText}>
                      {chip.label}
                    </AppText>
                    <Ionicons name="close" size={13} color={BIAZINI_COLORS.primaryDark} />
                  </Pressable>
                ))}
                <Pressable onPress={resetFilters} style={styles.clearAllBtn}>
                  <AppText weight="bold" style={styles.clearLink}>
                    Limpar tudo
                  </AppText>
                </Pressable>
              </ScrollView>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          loadingVehicles && vehicles.length === 0 ? (
            <View>
              <SkeletonCard />
              <SkeletonCard />
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name={filters.onlyFavorites ? "heart-outline" : "car-outline"}
                  size={30}
                  color={BIAZINI_COLORS.primary}
                />
              </View>
              <AppText weight="extrabold" style={styles.emptyTitle}>
                {filters.onlyFavorites
                  ? "Nenhum favorito salvo ainda"
                  : "Nenhum veículo encontrado"}
              </AppText>
              <AppText style={styles.emptySub}>
                {filters.onlyFavorites
                  ? "Toque no coração de qualquer carro para guardar aqui."
                  : "Ajuste ou limpe os filtros para ver todo o estoque disponível."}
              </AppText>
              <Pressable onPress={resetFilters} style={styles.emptyBtn}>
                <AppText weight="bold" style={styles.emptyBtnText}>
                  Ver todo o pátio
                </AppText>
              </Pressable>
            </View>
          )
        }
      />

      {comparedVehicles.length > 0 && (
        <Pressable
          onPress={() => {
            hapticImpactLight();
            setCompareModalOpen(true);
          }}
          style={styles.compareFab}
        >
          <Ionicons name="git-compare-outline" size={18} color="#FFFFFF" />
          <AppText weight="extrabold" style={styles.compareFabText}>
            Comparar ({comparedVehicles.length}/3)
          </AppText>
        </Pressable>
      )}

      {/* Advanced Filter Modal */}
      <Modal
        visible={filterSheetOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setFilterSheetOpen(false)}
      >
        <View style={styles.sheetRoot}>
          <View style={styles.sheetHeader}>
            <AppText weight="extrabold" style={styles.sheetTitle}>
              Filtros e ordenação
            </AppText>
            <View style={styles.sheetHeaderActions}>
              <Pressable onPress={resetFilters}>
                <AppText weight="bold" style={styles.clearLink}>
                  Limpar
                </AppText>
              </Pressable>
              <Pressable
                onPress={() => setFilterSheetOpen(false)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={20} color={BIAZINI_COLORS.foreground} />
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.sheetBody}>
            <FilterGroup title="Ordenar por">
              {SORT_OPTIONS.map((opt) => (
                <FilterChip
                  key={opt.id}
                  label={opt.label}
                  active={filters.sortBy === opt.id}
                  onPress={() => setFilters((prev) => ({ ...prev, sortBy: opt.id }))}
                />
              ))}
            </FilterGroup>

            <FilterGroup title="Marca">
              {availableBrands.map((brand) => (
                <FilterChip
                  key={brand}
                  label={brand}
                  active={filters.brand === brand}
                  onPress={() => setFilters((prev) => ({ ...prev, brand }))}
                />
              ))}
            </FilterGroup>

            <FilterGroup title="Categoria">
              {CATEGORIES.map((cat) => (
                <FilterChip
                  key={cat}
                  label={cat}
                  active={filters.category === cat}
                  onPress={() => setFilters((prev) => ({ ...prev, category: cat }))}
                />
              ))}
            </FilterGroup>

            <FilterGroup title="Faixa de preço">
              {PRICE_RANGES.map((range) => (
                <FilterChip
                  key={range.id}
                  label={range.label}
                  active={filters.priceRange === range.id}
                  onPress={() =>
                    setFilters((prev) => ({ ...prev, priceRange: range.id }))
                  }
                />
              ))}
            </FilterGroup>

            <FilterGroup title="Câmbio">
              {TRANSMISSIONS.map((tr) => (
                <FilterChip
                  key={tr}
                  label={tr}
                  active={filters.transmission === tr}
                  onPress={() =>
                    setFilters((prev) => ({ ...prev, transmission: tr }))
                  }
                />
              ))}
            </FilterGroup>

            <FilterGroup title="Combustível">
              {FUELS.map((fuel) => (
                <FilterChip
                  key={fuel}
                  label={fuel}
                  active={filters.fuel === fuel}
                  onPress={() => setFilters((prev) => ({ ...prev, fuel }))}
                />
              ))}
            </FilterGroup>
          </ScrollView>

          <View style={[styles.sheetFooter, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Pressable
              onPress={() => {
                hapticSelection();
                setFilterSheetOpen(false);
              }}
              style={styles.applyBtn}
            >
              <AppText weight="extrabold" style={styles.applyBtnText}>
                Mostrar {filtered.length}{" "}
                {filtered.length === 1 ? "veículo" : "veículos"}
              </AppText>
            </Pressable>
          </View>
        </View>
      </Modal>

      <CompareModal
        visible={compareModalOpen}
        vehicles={comparedVehicles}
        apiBaseUrl={apiBaseUrl}
        onClose={() => setCompareModalOpen(false)}
        onClear={clearCompare}
        onRemove={(id) => toggleCompare(id)}
        onOpenVehicle={(slug) => router.push(`/veiculo/${slug}`)}
      />
    </View>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.filterGroup}>
      <AppText weight="extrabold" style={styles.filterGroupTitle}>
        {title}
      </AppText>
      <View style={styles.filterChipWrap}>{children}</View>
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        hapticSelection();
        onPress();
      }}
      style={[styles.fChip, active && styles.fChipActive]}
    >
      <AppText
        weight="bold"
        style={[styles.fChipText, active && styles.fChipTextActive]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.background,
  },
  header: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
  },
  headerSub: {
    color: "#A1A1AA",
    fontSize: 12,
    marginTop: 1,
  },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: BIAZINI_COLORS.surfaceDarkMuted,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderDark,
    borderRadius: BIAZINI_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  filterBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  filterCount: {
    backgroundColor: BIAZINI_COLORS.primary,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  filterCountText: {
    color: "#FFFFFF",
    fontSize: 10,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.md,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: BIAZINI_FONTS.medium,
    fontSize: 14,
    color: BIAZINI_COLORS.foreground,
  },
  quickChips: {
    gap: 8,
    paddingVertical: 2,
  },
  qChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BIAZINI_RADIUS.pill,
    backgroundColor: "rgba(255,255,255,0.09)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  qChipActive: {
    backgroundColor: BIAZINI_COLORS.primary,
    borderColor: BIAZINI_COLORS.primary,
  },
  qChipFavActive: {
    backgroundColor: "#BE123C",
    borderColor: "#BE123C",
  },
  qChipText: {
    color: "#E4E4E7",
    fontSize: 12,
  },
  qChipTextActive: {
    color: "#FFFFFF",
  },
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 96,
  },
  activeBarWrap: {
    marginBottom: 12,
  },
  activeChipsRow: {
    gap: 8,
    alignItems: "center",
    paddingRight: 8,
  },
  removableChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: BIAZINI_COLORS.primarySoft,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.primaryBorder,
    borderRadius: BIAZINI_RADIUS.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  removableChipText: {
    fontSize: 12,
    color: BIAZINI_COLORS.primaryDark,
  },
  clearAllBtn: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  clearLink: {
    fontSize: 12,
    color: BIAZINI_COLORS.primary,
  },
  emptyBox: {
    marginTop: 24,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    padding: 32,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderSubtle,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: BIAZINI_COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 16,
    color: BIAZINI_COLORS.foreground,
    textAlign: "center",
  },
  emptySub: {
    fontSize: 13,
    color: BIAZINI_COLORS.muted,
    textAlign: "center",
    lineHeight: 18,
  },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderRadius: BIAZINI_RADIUS.md,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  emptyBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  compareFab: {
    position: "absolute",
    right: 16,
    bottom: 16,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderRadius: BIAZINI_RADIUS.pill,
    paddingHorizontal: 18,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    ...BIAZINI_SHADOWS.floating,
  },
  compareFabText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  // Filter Sheet
  sheetRoot: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.background,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: BIAZINI_COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: BIAZINI_COLORS.border,
  },
  sheetTitle: {
    fontSize: 18,
    color: BIAZINI_COLORS.foreground,
  },
  sheetHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BIAZINI_COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetBody: {
    padding: 16,
    gap: 20,
  },
  filterGroup: {
    gap: 10,
  },
  filterGroupTitle: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
  },
  filterChipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  fChip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    backgroundColor: BIAZINI_COLORS.surface,
  },
  fChipActive: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderColor: BIAZINI_COLORS.surfaceDark,
  },
  fChipText: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
  },
  fChipTextActive: {
    color: "#FFFFFF",
  },
  sheetFooter: {
    padding: 16,
    backgroundColor: BIAZINI_COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: BIAZINI_COLORS.border,
  },
  applyBtn: {
    backgroundColor: BIAZINI_COLORS.primary,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 14,
    alignItems: "center",
  },
  applyBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
  },
});
