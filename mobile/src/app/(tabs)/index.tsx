import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Linking,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/AppText";
import { SkeletonCard } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { VehicleCard } from "@/components/VehicleCard";
import { useBiazini } from "@/context/BiaziniContext";
import { apiCreateLead } from "@/lib/api";
import { hapticImpactLight, hapticSelection, hapticSuccess } from "@/lib/haptics";
import type { VehicleCategory } from "@/lib/types";
import { buildSimulationMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  BIAZINI_COLORS,
  BIAZINI_FONTS,
  BIAZINI_RADIUS,
  BIAZINI_SHADOWS,
  BIAZINI_STORE_INFO,
} from "@/theme/colors";

const CATEGORY_SHORTCUTS: Array<{
  id: "Todas" | VehicleCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: "Todas", label: "Todos", icon: "grid-outline" },
  { id: "Hatch", label: "Hatch", icon: "car-outline" },
  { id: "Sedan", label: "Sedan", icon: "car-sport-outline" },
  { id: "SUV", label: "SUV", icon: "trail-sign-outline" },
  { id: "Utilitário", label: "Utilitário", icon: "cube-outline" },
];

const FAQ_ITEMS = [
  {
    q: "Posso simular financiamento antes de escolher um carro?",
    a: "Sim. Use a pré-simulação rápida informando a faixa de valor desejada e nossa equipe retorna no WhatsApp com as opções do pátio que cabem no seu perfil.",
  },
  {
    q: "A Biazini aceita meu carro usado na troca?",
    a: "Sim. Sinalize que possui veículo na troca e envie modelo, ano e quilometragem para agilizar a pré-avaliação desde o primeiro contato.",
  },
  {
    q: "Quais cidades a loja atende além de Franco da Rocha?",
    a: "Atendemos compradores de Franco da Rocha, Francisco Morato, Caieiras, Mairiporã e toda a Grande São Paulo.",
  },
  {
    q: "Qual o horário de atendimento presencial?",
    a: "De segunda a sexta, das 09h às 18h, e aos sábados, das 09h às 14h, na Rua Doutor Hamilton Prado, 801 — Centro.",
  },
] as const;

export default function VitrineScreen() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const {
    vehicles,
    apiBaseUrl,
    isOfflineFallback,
    loadingVehicles,
    favoriteIds,
    toggleFavorite,
    isFavorite,
    setPendingCatalogPreset,
    refreshData,
  } = useBiazini();

  const [quickSearch, setQuickSearch] = useState("");
  const [simModalOpen, setSimModalOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Quick simulation modal fields
  const [name, setName] = useState("");
  const [interest, setInterest] = useState("");
  const [hasTradeIn, setHasTradeIn] = useState<"Não" | "Sim">("Não");
  const [downPayment, setDownPayment] = useState("");

  const activeVehicles = useMemo(
    () => vehicles.filter((v) => v.status !== "vendido"),
    [vehicles]
  );

  const featured = useMemo(() => activeVehicles.slice(0, 5), [activeVehicles]);

  function openCatalogWith(preset: {
    search?: string;
    category?: "Todas" | VehicleCategory;
    onlyFavorites?: boolean;
  }) {
    hapticSelection();
    setPendingCatalogPreset(preset);
    router.push("/estoque");
  }

  function handleSearchSubmit() {
    openCatalogWith({ search: quickSearch.trim() });
    setQuickSearch("");
  }

  const handleToggleFav = useCallback(
    (id: string) => {
      const added = toggleFavorite(id);
      showToast(
        added ? "Veículo salvo nos favoritos." : "Removido dos favoritos.",
        added ? "success" : "default"
      );
    },
    [showToast, toggleFavorite]
  );

  const renderFeaturedItem = useCallback(
    ({ item: vehicle }: { item: (typeof featured)[number] }) => (
      <VehicleCard
        variant="compact"
        vehicle={vehicle}
        apiBaseUrl={apiBaseUrl}
        isFavorite={isFavorite(vehicle.id)}
        onToggleFavorite={() => handleToggleFav(vehicle.id)}
        onPress={() => router.push(`/veiculo/${vehicle.slug}`)}
      />
    ),
    [apiBaseUrl, handleToggleFav, isFavorite]
  );

  async function handleQuickSimulate() {
    if (!name.trim() || !interest.trim()) {
      showToast("Informe seu nome e o que procura.", "warning");
      return;
    }

    void apiCreateLead(apiBaseUrl, {
      firstName: name.trim(),
      interest: interest.trim(),
      hasTradeIn,
      downPaymentHint: downPayment.trim() || undefined,
      source: "simulacao_home",
    });

    hapticSuccess();
    setSimModalOpen(false);
    const msg = buildSimulationMessage({
      name,
      interest,
      hasTradeIn,
      downPayment,
    });
    await Linking.openURL(buildWhatsAppUrl(msg));
    setName("");
    setInterest("");
    setDownPayment("");
  }

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={loadingVehicles}
            onRefresh={() => void refreshData()}
            tintColor="#FFFFFF"
            progressViewOffset={insets.top}
          />
        }
      >
        {/* Header Hero */}
        <LinearGradient
          colors={["#09090B", "#141417", "#1C0A0A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 12 }]}
        >
          <View style={styles.topBar}>
            <View style={styles.brandRow}>
              <View style={styles.iconFrame}>
                <Image
                  source={require("../../../assets/images/icon.jpeg")}
                  style={styles.brandIcon}
                  contentFit="cover"
                />
              </View>
              <View>
                <AppText weight="extrabold" style={styles.brandName}>
                  Biazini Veículos
                </AppText>
                <View style={styles.locationRow}>
                  <Ionicons name="location" size={11} color="#FCA5A5" />
                  <AppText weight="medium" style={styles.brandLocation}>
                    {BIAZINI_STORE_INFO.shortAddress}
                  </AppText>
                </View>
              </View>
            </View>

            <View style={styles.topActions}>
              <Pressable
                onPress={() => openCatalogWith({ onlyFavorites: true })}
                style={styles.iconBtn}
                accessibilityLabel="Ver favoritos"
              >
                <Ionicons
                  name={favoriteIds.length > 0 ? "heart" : "heart-outline"}
                  size={19}
                  color={favoriteIds.length > 0 ? "#EF4444" : "#FFFFFF"}
                />
                {favoriteIds.length > 0 && (
                  <View style={styles.favBadge}>
                    <AppText weight="extrabold" style={styles.favBadgeText}>
                      {favoriteIds.length}
                    </AppText>
                  </View>
                )}
              </Pressable>

              <Pressable
                onPress={() => {
                  hapticImpactLight();
                  void Linking.openURL(
                    buildWhatsAppUrl(
                      "Olá, Biazini Veículos! Vim pelo app e gostaria de falar com um consultor."
                    )
                  );
                }}
                style={styles.whatsappHeaderBtn}
                accessibilityLabel="Falar no WhatsApp"
              >
                <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          <View style={styles.heroCopy}>
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={12} color="#FACC15" />
              <AppText weight="semibold" style={styles.ratingText}>
                {BIAZINI_STORE_INFO.rating} no Google ({BIAZINI_STORE_INFO.reviewCount} avaliações)
              </AppText>
            </View>
            <AppText weight="extrabold" style={styles.heroTitle}>
              Encontre seu próximo seminovo sem enrolação.
            </AppText>
          </View>

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={BIAZINI_COLORS.muted} />
            <TextInput
              style={styles.searchInput}
              value={quickSearch}
              onChangeText={setQuickSearch}
              onSubmitEditing={handleSearchSubmit}
              returnKeyType="search"
              placeholder="Busque por marca, modelo ou ano..."
              placeholderTextColor={BIAZINI_COLORS.mutedLight}
            />
            {quickSearch.length > 0 ? (
              <Pressable onPress={handleSearchSubmit} style={styles.searchGoBtn}>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </Pressable>
            ) : (
              <Pressable
                onPress={() => openCatalogWith({})}
                style={styles.searchFilterHint}
                accessibilityLabel="Abrir filtros no estoque"
              >
                <Ionicons name="options-outline" size={17} color={BIAZINI_COLORS.foreground} />
              </Pressable>
            )}
          </View>
        </LinearGradient>

        {isOfflineFallback && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={15} color={BIAZINI_COLORS.warningDark} />
            <AppText weight="semibold" style={styles.offlineText}>
              Modo demonstração offline · conecte a API na aba Equipe
            </AppText>
          </View>
        )}

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText weight="extrabold" style={styles.sectionTitle}>
              Categorias
            </AppText>
            <Pressable onPress={() => openCatalogWith({})}>
              <AppText weight="bold" style={styles.sectionLink}>
                Ver estoque ({activeVehicles.length})
              </AppText>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {CATEGORY_SHORTCUTS.map((cat) => (
              <Pressable
                key={cat.id}
                onPress={() => openCatalogWith({ category: cat.id })}
                style={({ pressed }) => [styles.catCard, pressed && styles.pressed]}
              >
                <View style={styles.catIconWrap}>
                  <Ionicons name={cat.icon} size={20} color={BIAZINI_COLORS.primary} />
                </View>
                <AppText weight="bold" style={styles.catLabel}>
                  {cat.label}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Featured Carousel */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <AppText weight="extrabold" style={styles.sectionTitle}>
                Destaques do pátio
              </AppText>
              <AppText weight="medium" style={styles.sectionSubtitle}>
                Seminovos selecionados prontos para entrega
              </AppText>
            </View>
            <Pressable onPress={() => openCatalogWith({})}>
              <AppText weight="bold" style={styles.sectionLink}>
                Ver todos
              </AppText>
            </Pressable>
          </View>

          {loadingVehicles && featured.length === 0 ? (
            <View style={[styles.carouselRow, { flexDirection: "row" }]}>
              <SkeletonCard variant="compact" />
              <SkeletonCard variant="compact" />
            </View>
          ) : (
            <FlatList
              horizontal
              data={featured}
              keyExtractor={(item) => item.id}
              renderItem={renderFeaturedItem}
              showsHorizontalScrollIndicator={false}
              snapToInterval={280}
              decelerationRate="fast"
              initialNumToRender={3}
              maxToRenderPerBatch={3}
              windowSize={3}
              ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
              contentContainerStyle={styles.carouselRow}
            />
          )}
        </View>

        {/* Quick Simulation Banner */}
        <View style={styles.padX}>
          <LinearGradient
            colors={["#DC2626", "#991B1B"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.simBanner}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <AppText weight="extrabold" style={styles.simBannerTitle}>
                Simule em 1 minuto
              </AppText>
              <AppText weight="medium" style={styles.simBannerSub}>
                Envie seu perfil e receba opções com ou sem usado na troca direto no WhatsApp.
              </AppText>
            </View>
            <View style={styles.simBannerActions}>
              <Pressable
                onPress={() => {
                  hapticImpactLight();
                  setHasTradeIn("Não");
                  setSimModalOpen(true);
                }}
                style={styles.simBannerBtn}
              >
                <AppText weight="extrabold" style={styles.simBannerBtnText}>
                  Simular agora
                </AppText>
              </Pressable>
              <Pressable
                onPress={() => {
                  hapticImpactLight();
                  setHasTradeIn("Sim");
                  setSimModalOpen(true);
                }}
                style={styles.simBannerBtnGhost}
              >
                <AppText weight="bold" style={styles.simBannerBtnGhostText}>
                  Avaliar troca
                </AppText>
              </Pressable>
            </View>
          </LinearGradient>
        </View>

        {/* Trust Props */}
        <View style={styles.section}>
          <AppText weight="extrabold" style={[styles.sectionTitle, styles.padX]}>
            Por que a Biazini Veículos
          </AppText>
          <View style={[styles.trustList, styles.padX]}>
            <TrustItem
              icon="shield-checkmark-outline"
              title="Transparência total"
              description="Informações claras de conservação, histórico e condições antes de sair de casa."
            />
            <TrustItem
              icon="swap-horizontal-outline"
              title="Avaliação ágil na troca"
              description="Pré-avaliação justa do seu usado e encaminhamento rápido para financiamento."
            />
            <TrustItem
              icon="chatbubbles-outline"
              title="Negociação direta com a loja"
              description="Atendimento humano sem robôs, direto com quem decide no pátio."
            />
          </View>
        </View>

        {/* FAQ Accordion */}
        <View style={styles.section}>
          <AppText weight="extrabold" style={[styles.sectionTitle, styles.padX]}>
            Dúvidas frequentes
          </AppText>
          <View style={[styles.faqList, styles.padX]}>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <Pressable
                  key={item.q}
                  onPress={() => {
                    hapticSelection();
                    setOpenFaqIndex(isOpen ? null : idx);
                  }}
                  style={styles.faqCard}
                >
                  <View style={styles.faqHeader}>
                    <AppText weight="bold" style={styles.faqQuestion}>
                      {item.q}
                    </AppText>
                    <Ionicons
                      name={isOpen ? "chevron-up" : "chevron-down"}
                      size={18}
                      color={BIAZINI_COLORS.muted}
                    />
                  </View>
                  {isOpen && (
                    <AppText style={styles.faqAnswer}>{item.a}</AppText>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Store Card */}
        <View style={[styles.storeCard, styles.marginX]}>
          <View style={styles.storeHeader}>
            <View style={styles.storeIconBadge}>
              <Ionicons name="storefront-outline" size={18} color={BIAZINI_COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText weight="extrabold" style={styles.storeTitle}>
                Loja física no Centro
              </AppText>
              <AppText weight="medium" style={styles.storeMeta}>
                {BIAZINI_STORE_INFO.address}
              </AppText>
            </View>
          </View>
          <AppText weight="medium" style={styles.storeHours}>
            {BIAZINI_STORE_INFO.hours}
          </AppText>
          <View style={styles.storeButtons}>
            <Pressable
              onPress={() => void Linking.openURL(BIAZINI_STORE_INFO.mapsUrl)}
              style={styles.storeBtn}
            >
              <Ionicons name="map-outline" size={15} color={BIAZINI_COLORS.foreground} />
              <AppText weight="bold" style={styles.storeBtnText}>
                Maps
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => void Linking.openURL(BIAZINI_STORE_INFO.phoneTel)}
              style={styles.storeBtn}
            >
              <Ionicons name="call-outline" size={15} color={BIAZINI_COLORS.foreground} />
              <AppText weight="bold" style={styles.storeBtnText}>
                Ligar
              </AppText>
            </Pressable>
            <Pressable
              onPress={() =>
                void Linking.openURL(
                  buildWhatsAppUrl(
                    "Olá, Biazini Veículos! Gostaria de agendar uma visita na loja."
                  )
                )
              }
              style={[styles.storeBtn, styles.storeBtnPrimary]}
            >
              <Ionicons name="logo-whatsapp" size={15} color="#FFFFFF" />
              <AppText weight="bold" style={styles.storeBtnPrimaryText}>
                WhatsApp
              </AppText>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Quick Simulation Modal */}
      <Modal
        visible={simModalOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSimModalOpen(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <View>
              <AppText weight="extrabold" style={styles.modalTitle}>
                Pré-simulação rápida
              </AppText>
              <AppText style={styles.modalSub}>
                Resposta direta no WhatsApp da loja
              </AppText>
            </View>
            <Pressable
              onPress={() => setSimModalOpen(false)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={20} color={BIAZINI_COLORS.foreground} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <AppText weight="bold" style={styles.inputLabel}>
              Seu nome *
            </AppText>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ex.: Carlos Silva"
              placeholderTextColor={BIAZINI_COLORS.mutedLight}
            />

            <AppText weight="bold" style={styles.inputLabel}>
              Categoria ou faixa de valor *
            </AppText>
            <TextInput
              style={styles.input}
              value={interest}
              onChangeText={setInterest}
              placeholder="Ex.: Hatch ou SUV até R$ 75 mil"
              placeholderTextColor={BIAZINI_COLORS.mutedLight}
            />

            <AppText weight="bold" style={styles.inputLabel}>
              Tem carro na troca?
            </AppText>
            <View style={styles.toggleRow}>
              {(["Não", "Sim"] as const).map((opt) => (
                <Pressable
                  key={opt}
                  onPress={() => {
                    hapticSelection();
                    setHasTradeIn(opt);
                  }}
                  style={[
                    styles.toggleChip,
                    hasTradeIn === opt && styles.toggleChipActive,
                  ]}
                >
                  <AppText
                    weight="bold"
                    style={[
                      styles.toggleChipText,
                      hasTradeIn === opt && styles.toggleChipTextActive,
                    ]}
                  >
                    {opt}
                  </AppText>
                </Pressable>
              ))}
            </View>

            <AppText weight="bold" style={styles.inputLabel}>
              Entrada aproximada
            </AppText>
            <TextInput
              style={styles.input}
              value={downPayment}
              onChangeText={setDownPayment}
              placeholder="Ex.: R$ 15.000 ou A definir"
              placeholderTextColor={BIAZINI_COLORS.mutedLight}
            />

            <Pressable onPress={handleQuickSimulate} style={styles.whatsappSubmit}>
              <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
              <AppText weight="bold" style={styles.whatsappSubmitText}>
                Enviar pelo WhatsApp
              </AppText>
            </Pressable>

            <AppText style={styles.lgpdNote}>
              Privacidade (LGPD): não pedimos CPF neste envio. Simulação inicial sujeita à
              análise de crédito.
            </AppText>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

function TrustItem({
  icon,
  title,
  description,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.trustCard}>
      <View style={styles.trustIcon}>
        <Ionicons name={icon} size={19} color={BIAZINI_COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText weight="bold" style={styles.trustTitle}>
          {title}
        </AppText>
        <AppText style={styles.trustDesc}>{description}</AppText>
      </View>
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
  content: {
    paddingBottom: 32,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  padX: {
    paddingHorizontal: 16,
  },
  marginX: {
    marginHorizontal: 16,
  },
  hero: {
    paddingHorizontal: 16,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: 16,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconFrame: {
    width: 40,
    height: 40,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },
  brandIcon: {
    width: "100%",
    height: "100%",
  },
  brandName: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 1,
  },
  brandLocation: {
    color: "#D4D4D8",
    fontSize: 11,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  favBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: BIAZINI_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  favBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
  },
  whatsappHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: BIAZINI_COLORS.whatsapp,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCopy: {
    gap: 8,
  },
  ratingPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BIAZINI_RADIUS.pill,
  },
  ratingText: {
    color: "#F4F4F5",
    fontSize: 11,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    lineHeight: 30,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    paddingLeft: 14,
    paddingRight: 6,
    height: 50,
    ...BIAZINI_SHADOWS.elevated,
  },
  searchInput: {
    flex: 1,
    fontFamily: BIAZINI_FONTS.medium,
    fontSize: 14,
    color: BIAZINI_COLORS.foreground,
  },
  searchGoBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: BIAZINI_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  searchFilterHint: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: BIAZINI_COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  offlineBanner: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: BIAZINI_COLORS.warningSoft,
    borderRadius: BIAZINI_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  offlineText: {
    flex: 1,
    fontSize: 12,
    color: BIAZINI_COLORS.warningDark,
  },
  section: {
    marginTop: 22,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    color: BIAZINI_COLORS.foreground,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
    marginTop: 1,
  },
  sectionLink: {
    fontSize: 13,
    color: BIAZINI_COLORS.primary,
  },
  categoryRow: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 10,
  },
  catCard: {
    minWidth: 86,
    paddingHorizontal: 10,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    paddingVertical: 12,
    alignItems: "center",
    gap: 7,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
  },
  catIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: BIAZINI_COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  catLabel: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
  },
  carouselRow: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 12,
  },
  simBanner: {
    marginTop: 22,
    borderRadius: BIAZINI_RADIUS.xl,
    padding: 18,
    gap: 14,
    ...BIAZINI_SHADOWS.elevated,
  },
  simBannerTitle: {
    color: "#FFFFFF",
    fontSize: 19,
  },
  simBannerSub: {
    color: "#FEE2E2",
    fontSize: 13,
    lineHeight: 19,
  },
  simBannerActions: {
    flexDirection: "row",
    gap: 8,
  },
  simBannerBtn: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: BIAZINI_RADIUS.md,
  },
  simBannerBtnText: {
    color: BIAZINI_COLORS.primaryDark,
    fontSize: 13,
  },
  simBannerBtnGhost: {
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: BIAZINI_RADIUS.md,
  },
  simBannerBtnGhostText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  faqList: {
    gap: 8,
  },
  faqCard: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    padding: 14,
    gap: 8,
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
    lineHeight: 18,
  },
  faqAnswer: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
    lineHeight: 18,
  },
  trustList: {
    gap: 10,
  },
  trustCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
  },
  trustIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: BIAZINI_COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  trustTitle: {
    fontSize: 14,
    color: BIAZINI_COLORS.foreground,
  },
  trustDesc: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
    lineHeight: 17,
    marginTop: 2,
  },
  storeCard: {
    marginTop: 20,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
  },
  storeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  storeIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: BIAZINI_COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  storeTitle: {
    fontSize: 15,
    color: BIAZINI_COLORS.foreground,
  },
  storeMeta: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
    marginTop: 1,
  },
  storeHours: {
    fontSize: 12,
    color: BIAZINI_COLORS.foregroundSecondary,
  },
  storeButtons: {
    flexDirection: "row",
    gap: 8,
  },
  storeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 10,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
  },
  storeBtnText: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
  },
  storeBtnPrimary: {
    backgroundColor: BIAZINI_COLORS.whatsapp,
    borderColor: BIAZINI_COLORS.whatsapp,
  },
  storeBtnPrimaryText: {
    fontSize: 12,
    color: "#FFFFFF",
  },
  // Modal
  modalRoot: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.background,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: BIAZINI_COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: BIAZINI_COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    color: BIAZINI_COLORS.foreground,
  },
  modalSub: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
  },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BIAZINI_COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBody: {
    padding: 16,
    gap: 10,
  },
  inputLabel: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    borderRadius: BIAZINI_RADIUS.md,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontFamily: BIAZINI_FONTS.medium,
    fontSize: 14,
    color: BIAZINI_COLORS.foreground,
    backgroundColor: BIAZINI_COLORS.surface,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 8,
  },
  toggleChip: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    alignItems: "center",
    backgroundColor: BIAZINI_COLORS.surface,
  },
  toggleChipActive: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderColor: BIAZINI_COLORS.surfaceDark,
  },
  toggleChipText: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
  },
  toggleChipTextActive: {
    color: "#FFFFFF",
  },
  whatsappSubmit: {
    marginTop: 8,
    backgroundColor: BIAZINI_COLORS.whatsapp,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  whatsappSubmitText: {
    color: "#FFFFFF",
    fontSize: 15,
  },
  lgpdNote: {
    fontSize: 11,
    color: BIAZINI_COLORS.muted,
    textAlign: "center",
    lineHeight: 16,
    marginTop: 4,
  },
});
