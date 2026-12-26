import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/AppText";
import { BrandMark } from "@/components/BrandMark";
import { SkeletonBlock, SkeletonKpiGrid, SkeletonTeamRow } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { useBiazini } from "@/context/BiaziniContext";
import { DEMO_ACCOUNTS } from "@/lib/api";
import { resolveVehicleImageSource } from "@/data/seed-vehicles";
import { calculateFinancingEstimate } from "@/lib/financing";
import {
  formatCurrencyInput,
  formatKm,
  formatNumberInput,
  formatPriceBRL,
  parseDigits,
} from "@/lib/format";
import { hapticImpactLight, hapticSelection, hapticSuccess } from "@/lib/haptics";
import type {
  LeadStatus,
  VehicleCategory,
  VehicleFuel,
  VehicleStatus,
  VehicleTransmission,
} from "@/lib/types";
import {
  BIAZINI_COLORS,
  BIAZINI_FONTS,
  BIAZINI_RADIUS,
  BIAZINI_SHADOWS,
} from "@/theme/colors";

const STATUS_META: Record<
  VehicleStatus,
  { label: string; bg: string; activeBg: string; color: string }
> = {
  disponivel: {
    label: "Disponível",
    bg: BIAZINI_COLORS.background,
    activeBg: BIAZINI_COLORS.success,
    color: BIAZINI_COLORS.successDark,
  },
  reservado: {
    label: "Reservado",
    bg: BIAZINI_COLORS.background,
    activeBg: BIAZINI_COLORS.warning,
    color: BIAZINI_COLORS.warningDark,
  },
  vendido: {
    label: "Vendido",
    bg: BIAZINI_COLORS.background,
    activeBg: BIAZINI_COLORS.muted,
    color: BIAZINI_COLORS.foregroundSecondary,
  },
};

const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; bg: string; color: string; next?: LeadStatus; nextLabel?: string }
> = {
  novo: {
    label: "Novo",
    bg: BIAZINI_COLORS.dangerSoft,
    color: BIAZINI_COLORS.primaryDark,
    next: "em_atendimento",
    nextLabel: "Iniciar atendimento",
  },
  em_atendimento: {
    label: "Em atendimento",
    bg: BIAZINI_COLORS.warningSoft,
    color: BIAZINI_COLORS.warningDark,
    next: "proposta_enviada",
    nextLabel: "Marcar proposta enviada",
  },
  proposta_enviada: {
    label: "Proposta enviada",
    bg: BIAZINI_COLORS.infoSoft,
    color: BIAZINI_COLORS.info,
    next: "fechado",
    nextLabel: "Marcar como fechado",
  },
  fechado: {
    label: "Fechado",
    bg: BIAZINI_COLORS.successSoft,
    color: BIAZINI_COLORS.successDark,
  },
  perdido: {
    label: "Perdido",
    bg: BIAZINI_COLORS.background,
    color: BIAZINI_COLORS.muted,
  },
};

export default function EquipeScreen() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const {
    apiBaseUrl,
    setApiBaseUrl,
    session,
    vehicles,
    leads,
    loadingVehicles,
    isOfflineFallback,
    login,
    enterDemoRole,
    logout,
    refreshData,
    updateVehicleStatus,
    createVehicle,
    createLead,
    updateLeadStatus,
  } = useBiazini();

  const [serverUrlInput, setServerUrlInput] = useState(apiBaseUrl);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"patio" | "leads" | "novo">("patio");
  const [patioSearch, setPatioSearch] = useState("");
  const [patioStatusFilter, setPatioStatusFilter] = useState<"todos" | VehicleStatus>("todos");
  const [leadStatusFilter, setLeadStatusFilter] = useState<"todos" | LeadStatus>("todos");

  // Quick counter lead modal
  const [newLeadOpen, setNewLeadOpen] = useState(false);
  const [leadFirstName, setLeadFirstName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadInterest, setLeadInterest] = useState("");
  const [leadTradeIn, setLeadTradeIn] = useState<"Não" | "Sim">("Não");
  const [leadDownPayment, setLeadDownPayment] = useState("");

  // New vehicle form (Admin only)
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [version, setVersion] = useState("");
  const [year, setYear] = useState("2022/2022");
  const [kmText, setKmText] = useState("42000");
  const [priceText, setPriceText] = useState("64900");
  const [color, setColor] = useState("Prata");
  const [highlight, setHighlight] = useState("");
  const [category, setCategory] = useState<VehicleCategory>("Hatch");
  const [transmission, setTransmission] = useState<VehicleTransmission>("Manual");
  const [fuel, setFuel] = useState<VehicleFuel>("Flex");
  const [imageUrl, setImageUrl] = useState("");
  const [savingVehicle, setSavingVehicle] = useState(false);

  const patioStats = useMemo(() => {
    const active = vehicles.filter((v) => v.status !== "vendido");
    const totalCapital = active.reduce((acc, v) => acc + v.price, 0);
    const avgTicket = active.length > 0 ? Math.round(totalCapital / active.length) : 0;
    const availableCount = vehicles.filter((v) => v.status === "disponivel").length;
    const reservedCount = vehicles.filter((v) => v.status === "reservado").length;
    return { activeCount: active.length, totalCapital, avgTicket, availableCount, reservedCount };
  }, [vehicles]);

  const filteredPatio = useMemo(() => {
    const q = patioSearch.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (patioStatusFilter !== "todos" && v.status !== patioStatusFilter) return false;
      if (!q) return true;
      return `${v.brand} ${v.model} ${v.version} ${v.year} ${v.color}`
        .toLowerCase()
        .includes(q);
    });
  }, [vehicles, patioSearch, patioStatusFilter]);

  const filteredLeads = useMemo(() => {
    if (leadStatusFilter === "todos") return leads;
    return leads.filter((l) => l.status === leadStatusFilter);
  }, [leads, leadStatusFilter]);

  async function handleShareProposal(v: (typeof vehicles)[number]) {
    const est = calculateFinancingEstimate({
      vehiclePrice: v.price,
      downPayment: Math.round(v.price * 0.2),
      months: 48,
    });
    hapticSelection();
    await Share.share({
      message: [
        `${v.brand} ${v.model} ${v.version} (${v.year})`,
        `${formatKm(v.km)} · ${v.transmission} · ${v.fuel} · ${v.color}`,
        `Valor à vista: ${formatPriceBRL(v.price)}`,
        `Estimativa 48x (20% entrada): ~${formatPriceBRL(est.estimatedInstallment)}/mês`,
        `Biazini Veículos — Franco da Rocha, SP`,
      ].join("\n"),
    });
  }

  async function handleCreateCounterLead() {
    if (!leadFirstName.trim() || !leadInterest.trim()) {
      showToast("Informe nome do cliente e interesse.", "warning");
      return;
    }
    await createLead({
      firstName: leadFirstName.trim(),
      contactPhone: leadPhone.trim() || undefined,
      interest: leadInterest.trim(),
      hasTradeIn: leadTradeIn,
      downPaymentHint: leadDownPayment.trim() || undefined,
      source: "balcao_vendedor",
    });
    hapticSuccess();
    setLeadFirstName("");
    setLeadPhone("");
    setLeadInterest("");
    setLeadDownPayment("");
    setLeadTradeIn("Não");
    setNewLeadOpen(false);
    showToast("Atendimento de balcão registrado.", "success");
  }

  async function handleSaveApiUrl() {
    await setApiBaseUrl(serverUrlInput);
    await refreshData();
    showToast("Endereço do servidor atualizado.", "success");
    setShowServerConfig(false);
  }

  async function handleLogin() {
    if (!email.trim() || !password) {
      showToast("Informe e-mail e senha.", "warning");
      return;
    }
    setAuthLoading(true);
    const res = await login(email, password);
    setAuthLoading(false);

    if (res.ok) {
      hapticSuccess();
      showToast(
        res.demoMode
          ? "API offline · acesso liberado em modo demo."
          : "Acesso liberado pela API.",
        res.demoMode ? "warning" : "success"
      );
      return;
    }
    showToast(res.error || "Credenciais inválidas.", res.demoMode ? "warning" : "danger");
  }

  async function handleStatusChange(id: string, brandName: string, nextStatus: VehicleStatus) {
    hapticSelection();
    const ok = await updateVehicleStatus(id, nextStatus);
    if (ok) {
      showToast(
        `${brandName} marcado como ${STATUS_META[nextStatus].label}.`,
        "success"
      );
    } else {
      showToast("Não foi possível atualizar o status.", "danger");
    }
  }

  async function handlePickPhoto(source: "gallery" | "camera") {
    if (source === "camera") {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        showToast("Libere a câmera para fotografar o veículo.", "warning");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
      if (!result.canceled && result.assets[0]?.uri) {
        setImageUrl(result.assets[0].uri);
      }
      return;
    }

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showToast("Libere a galeria para escolher uma foto.", "warning");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setImageUrl(result.assets[0].uri);
    }
  }

  async function handleCreateVehicle() {
    if (!brand.trim() || !model.trim()) {
      showToast("Informe marca e modelo do veículo.", "warning");
      return;
    }
    setSavingVehicle(true);
    const res = await createVehicle({
      brand: brand.trim(),
      model: model.trim(),
      version: version.trim(),
      year: year.trim() || "2022/2022",
      km: parseDigits(kmText),
      price: parseDigits(priceText),
      color: color.trim() || "Prata",
      highlight: highlight.trim() || undefined,
      category,
      transmission,
      fuel,
      images: imageUrl.trim() ? [imageUrl.trim()] : [],
      description: `${brand.trim()} ${model.trim()} selecionado no pátio da Biazini Veículos.`,
      features: ["Ar-condicionado", "Direção assistida", "Vidros elétricos"],
    });
    setSavingVehicle(false);

    if (res.ok) {
      hapticSuccess();
      setBrand("");
      setModel("");
      setVersion("");
      setHighlight("");
      setImageUrl("");
      setActiveTab("patio");
      showToast("Veículo cadastrado no pátio.", "success");
    } else {
      showToast(res.error || "Erro ao cadastrar veículo.", "danger");
    }
  }

  // Unauthenticated View
  if (!session) {
    return (
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.loginContent}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
        >
          <LinearGradient
            colors={["#09090B", "#18181B", "#220A0A"]}
            style={[styles.loginHero, { paddingTop: insets.top + 22 }]}
          >
            <View style={styles.loginLogoBox}>
              <Image
                source={require("../../../assets/images/logo.jpeg")}
                style={styles.loginLogo}
                contentFit="contain"
              />
            </View>
            <AppText weight="extrabold" style={styles.loginHeroTitle}>
              Portal da Equipe
            </AppText>
            <AppText weight="medium" style={styles.loginHeroSub}>
              Gerencie o pátio, reservas e atendimentos pelo celular.
            </AppText>
            <View
              style={[
                styles.statusPill,
                isOfflineFallback ? styles.statusPillWarn : styles.statusPillOk,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isOfflineFallback
                      ? BIAZINI_COLORS.warning
                      : BIAZINI_COLORS.success,
                  },
                ]}
              />
              <AppText weight="bold" style={styles.statusPillText}>
                {isOfflineFallback ? "Servidor offline · Demo disponível" : "API conectada"}
              </AppText>
            </View>
          </LinearGradient>

          <View style={styles.loginBody}>
            <View style={styles.card}>
              <AppText weight="extrabold" style={styles.cardTitle}>
                Entrar com sua conta
              </AppText>

              <AppText weight="bold" style={styles.inputLabel}>
                E-mail corporativo
              </AppText>
              <TextInput
                style={styles.input}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                placeholder="vendedor@biaziniveiculos.com.br"
                placeholderTextColor={BIAZINI_COLORS.mutedLight}
              />

              <AppText weight="bold" style={styles.inputLabel}>
                Senha
              </AppText>
              <View style={styles.passwordWrap}>
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Digite sua senha"
                  placeholderTextColor={BIAZINI_COLORS.mutedLight}
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={19}
                    color={BIAZINI_COLORS.muted}
                  />
                </Pressable>
              </View>

              <Pressable
                onPress={() => void handleLogin()}
                disabled={authLoading}
                style={styles.primaryBtn}
              >
                <Ionicons name="lock-closed-outline" size={17} color="#FFFFFF" />
                <AppText weight="extrabold" style={styles.primaryBtnText}>
                  {authLoading ? "Conectando na API..." : "Entrar no painel"}
                </AppText>
              </Pressable>

              {authLoading && (
                <View style={{ gap: 6, marginTop: 4 }}>
                  <SkeletonBlock height={10} width="72%" />
                  <SkeletonBlock height={10} width="46%" />
                </View>
              )}
            </View>

            <View style={styles.card}>
              <AppText weight="extrabold" style={styles.cardTitle}>
                Acesso rápido de demonstração
              </AppText>
              <AppText style={styles.subtitle}>
                Teste o fluxo completo de Vendedor ou Admin mesmo sem o servidor local ativo:
              </AppText>
              <View style={styles.demoRow}>
                <Pressable
                  disabled={authLoading}
                  onPress={async () => {
                    hapticImpactLight();
                    setEmail(DEMO_ACCOUNTS.vendedor.email);
                    setPassword(DEMO_ACCOUNTS.vendedor.password);
                    setAuthLoading(true);
                    await enterDemoRole("vendedor");
                    setAuthLoading(false);
                    showToast("Conectado como Vendedor.", "success");
                  }}
                  style={styles.demoBtn}
                >
                  <Ionicons name="person-outline" size={16} color={BIAZINI_COLORS.foreground} />
                  <AppText weight="bold" style={styles.demoBtnText}>
                    Vendedor
                  </AppText>
                </Pressable>
                <Pressable
                  disabled={authLoading}
                  onPress={async () => {
                    hapticImpactLight();
                    setEmail(DEMO_ACCOUNTS.admin.email);
                    setPassword(DEMO_ACCOUNTS.admin.password);
                    setAuthLoading(true);
                    await enterDemoRole("admin");
                    setAuthLoading(false);
                    showToast("Conectado como Administrador.", "success");
                  }}
                  style={styles.demoBtnDark}
                >
                  <Ionicons name="shield-checkmark-outline" size={16} color="#FFFFFF" />
                  <AppText weight="bold" style={styles.demoBtnTextDark}>
                    Administrador
                  </AppText>
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={() => setShowServerConfig((prev) => !prev)}
              style={styles.serverToggle}
            >
              <Ionicons name="server-outline" size={15} color={BIAZINI_COLORS.muted} />
              <AppText weight="bold" style={styles.serverToggleText}>
                Configurar URL do servidor
              </AppText>
              <Ionicons
                name={showServerConfig ? "chevron-up" : "chevron-down"}
                size={15}
                color={BIAZINI_COLORS.muted}
              />
            </Pressable>

            {showServerConfig && (
              <View style={styles.card}>
                <AppText style={styles.subtitle}>
                  Aponte para o servidor Next.js local (ex.: http://10.0.2.2:3101) ou produção na Vercel.
                </AppText>
                <TextInput
                  style={styles.input}
                  autoCapitalize="none"
                  value={serverUrlInput}
                  onChangeText={setServerUrlInput}
                  placeholder="http://10.0.2.2:3101"
                  placeholderTextColor={BIAZINI_COLORS.mutedLight}
                />
                <Pressable onPress={() => void handleSaveApiUrl()} style={styles.secondaryBtn}>
                  <AppText weight="bold" style={styles.secondaryBtnText}>
                    Salvar e testar conexão
                  </AppText>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // Authenticated Workspace
  const initials = session.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <View style={styles.root}>
      {/* Sticky Dark Workspace Header */}
      <View style={[styles.wsHeader, { paddingTop: insets.top + 10 }]}>
        <View style={styles.wsUserRow}>
          <View style={styles.avatar}>
            <AppText weight="extrabold" style={styles.avatarText}>
              {initials || "BV"}
            </AppText>
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.roleRow}>
              <View style={styles.rolePill}>
                <AppText weight="extrabold" style={styles.rolePillText}>
                  {session.role === "admin" ? "ADMIN" : "BALCÃO"}
                </AppText>
              </View>
              {isOfflineFallback && (
                <AppText weight="semibold" style={styles.offlineMini}>
                  Modo local
                </AppText>
              )}
            </View>
            <AppText weight="extrabold" style={styles.wsName} numberOfLines={1}>
              {session.name}
            </AppText>
          </View>

          <Pressable
            onPress={() => {
              hapticSelection();
              void refreshData();
            }}
            style={styles.wsIconBtn}
            accessibilityLabel="Atualizar dados"
          >
            <Ionicons name="refresh" size={18} color="#FFFFFF" />
          </Pressable>
          <Pressable
            onPress={() => {
              hapticImpactLight();
              void logout();
              showToast("Sessão encerrada.", "default");
            }}
            style={styles.wsIconBtn}
            accessibilityLabel="Sair"
          >
            <Ionicons name="log-out-outline" size={18} color="#FCA5A5" />
          </Pressable>
        </View>

        {/* Tabs */}
        <View style={styles.wsTabs}>
          <Pressable
            onPress={() => {
              hapticSelection();
              setActiveTab("patio");
            }}
            style={[styles.wsTab, activeTab === "patio" && styles.wsTabActive]}
          >
            <AppText
              weight="bold"
              style={[styles.wsTabText, activeTab === "patio" && styles.wsTabTextActive]}
            >
              Pátio ({vehicles.length})
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => {
              hapticSelection();
              setActiveTab("leads");
            }}
            style={[styles.wsTab, activeTab === "leads" && styles.wsTabActive]}
          >
            <AppText
              weight="bold"
              style={[styles.wsTabText, activeTab === "leads" && styles.wsTabTextActive]}
            >
              Leads ({leads.length})
            </AppText>
          </Pressable>

          {session.role === "admin" && (
            <Pressable
              onPress={() => {
                hapticSelection();
                setActiveTab("novo");
              }}
              style={[styles.wsTab, activeTab === "novo" && styles.wsTabActive]}
            >
              <AppText
                weight="bold"
                style={[styles.wsTabText, activeTab === "novo" && styles.wsTabTextActive]}
              >
                + Veículo
              </AppText>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={loadingVehicles}
            onRefresh={() => void refreshData()}
            tintColor={BIAZINI_COLORS.primary}
          />
        }
      >
        {/* Admin KPIs */}
        {session.role === "admin" && activeTab === "patio" && (
          loadingVehicles ? (
            <SkeletonKpiGrid />
          ) : (
            <View style={styles.kpiGrid}>
            <LinearGradient
              colors={["#09090B", "#1F0A0A"]}
              style={styles.kpiDark}
            >
              <AppText weight="bold" style={styles.kpiLabelDark}>
                CAPITAL EM PÁTIO
              </AppText>
              <AppText weight="extrabold" style={styles.kpiValueDark}>
                {formatPriceBRL(patioStats.totalCapital)}
              </AppText>
              <AppText weight="medium" style={styles.kpiSubDark}>
                Ticket médio: {formatPriceBRL(patioStats.avgTicket)}
              </AppText>
            </LinearGradient>
            <View style={styles.kpiRightCol}>
              <View style={styles.kpiSmall}>
                <AppText weight="bold" style={styles.kpiLabel}>
                  DISPONÍVEIS
                </AppText>
                <AppText weight="extrabold" style={[styles.kpiValue, { color: BIAZINI_COLORS.successDark }]}>
                  {patioStats.availableCount}
                </AppText>
              </View>
              <View style={styles.kpiSmall}>
                <AppText weight="bold" style={styles.kpiLabel}>
                  RESERVADOS
                </AppText>
                <AppText weight="extrabold" style={[styles.kpiValue, { color: BIAZINI_COLORS.warningDark }]}>
                  {patioStats.reservedCount}
                </AppText>
              </View>
            </View>
          </View>
          )
        )}

        {/* PATIO TAB */}
        {activeTab === "patio" && (
          <>
            <View style={styles.innerSearch}>
              <Ionicons name="search-outline" size={16} color={BIAZINI_COLORS.muted} />
              <TextInput
                style={styles.innerSearchInput}
                value={patioSearch}
                onChangeText={setPatioSearch}
                placeholder="Filtrar veículos no pátio..."
                placeholderTextColor={BIAZINI_COLORS.mutedLight}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterPillsRow}
            >
              {(
                [
                  { id: "todos", label: "Todos" },
                  { id: "disponivel", label: "Disponíveis" },
                  { id: "reservado", label: "Reservados" },
                  { id: "vendido", label: "Vendidos" },
                ] as const
              ).map((item) => {
                const active = patioStatusFilter === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      hapticSelection();
                      setPatioStatusFilter(item.id);
                    }}
                    style={[styles.filterPill, active && styles.filterPillActive]}
                  >
                    <AppText
                      weight="bold"
                      style={[
                        styles.filterPillText,
                        active && styles.filterPillTextActive,
                      ]}
                    >
                      {item.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>

            {loadingVehicles ? (
              <>
                <SkeletonTeamRow />
                <SkeletonTeamRow />
                <SkeletonTeamRow />
              </>
            ) : filteredPatio.map((v) => {
              const img = resolveVehicleImageSource(v.images[0], apiBaseUrl);
              const est = calculateFinancingEstimate({
                vehiclePrice: v.price,
                downPayment: Math.round(v.price * 0.2),
                months: 48,
              });
              return (
                <View key={v.id} style={styles.vCard}>
                  <Pressable
                    onPress={() => router.push(`/veiculo/${v.slug}`)}
                    style={styles.vCardTop}
                  >
                    <View style={styles.vThumb}>
                      {img ? (
                        <Image
                          source={img}
                          style={styles.vThumbImg}
                          contentFit="cover"
                          cachePolicy="memory-disk"
                        />
                      ) : (
                        <BrandMark brand={v.brand} size="sm" />
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText weight="extrabold" style={styles.vName} numberOfLines={1}>
                        {v.brand} {v.model}
                      </AppText>
                      <AppText weight="medium" style={styles.vMeta}>
                        {v.year} · {formatKm(v.km)} · {v.transmission}
                      </AppText>
                      <AppText weight="extrabold" style={styles.vPrice}>
                        {formatPriceBRL(v.price)}{" "}
                        <AppText weight="semibold" style={styles.vInstallment}>
                          (~{formatPriceBRL(est.estimatedInstallment)}/mês)
                        </AppText>
                      </AppText>
                    </View>
                    <Pressable
                      onPress={() => void handleShareProposal(v)}
                      style={styles.shareRowBtn}
                      hitSlop={6}
                      accessibilityLabel={`Compartilhar ficha de ${v.brand} ${v.model}`}
                    >
                      <Ionicons
                        name="share-outline"
                        size={17}
                        color={BIAZINI_COLORS.foreground}
                      />
                    </Pressable>
                  </Pressable>

                  <View style={styles.statusRow}>
                    {(["disponivel", "reservado", "vendido"] as const).map((st) => {
                      const meta = STATUS_META[st];
                      const active = v.status === st;
                      return (
                        <Pressable
                          key={st}
                          onPress={() =>
                            void handleStatusChange(v.id, `${v.brand} ${v.model}`, st)
                          }
                          style={[
                            styles.statusChip,
                            active && { backgroundColor: meta.activeBg, borderColor: meta.activeBg },
                          ]}
                        >
                          <AppText
                            weight="bold"
                            style={[
                              styles.statusChipText,
                              { color: active ? "#FFFFFF" : meta.color },
                            ]}
                          >
                            {meta.label}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </>
        )}

        {/* LEADS TAB */}
        {activeTab === "leads" && (
          <>
            <View style={styles.leadsTopBar}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterPillsRow}
              >
                {(
                  [
                    { id: "todos", label: "Todos" },
                    { id: "novo", label: "Novos" },
                    { id: "em_atendimento", label: "Em atend." },
                    { id: "proposta_enviada", label: "Proposta" },
                    { id: "fechado", label: "Fechados" },
                  ] as const
                ).map((item) => {
                  const active = leadStatusFilter === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        hapticSelection();
                        setLeadStatusFilter(item.id);
                      }}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                    >
                      <AppText
                        weight="bold"
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {item.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Pressable
                onPress={() => {
                  hapticImpactLight();
                  setNewLeadOpen(true);
                }}
                style={styles.addLeadBtn}
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <AppText weight="bold" style={styles.addLeadText}>
                  Novo atendimento de balcão
                </AppText>
              </Pressable>
            </View>

            {filteredLeads.length === 0 ? (
              <View style={styles.card}>
                <AppText style={styles.subtitle}>
                  Nenhum atendimento encontrado neste filtro.
                </AppText>
              </View>
            ) : (
              filteredLeads.map((lead) => {
                const meta = LEAD_STATUS_META[lead.status] ?? LEAD_STATUS_META.novo;
                const cleanPhone = (lead.contactPhone ?? "").replace(/\D/g, "");
                return (
                  <View key={lead.id} style={styles.leadCard}>
                    <View style={styles.leadTop}>
                      <View style={{ flex: 1 }}>
                        <AppText weight="extrabold" style={styles.leadName}>
                          {lead.firstName}
                        </AppText>
                        <AppText weight="medium" style={styles.leadInterest}>
                          {lead.interest}
                        </AppText>
                      </View>
                      <View style={[styles.leadBadge, { backgroundColor: meta.bg }]}>
                        <AppText weight="extrabold" style={[styles.leadBadgeText, { color: meta.color }]}>
                          {meta.label}
                        </AppText>
                      </View>
                    </View>

                    <View style={styles.leadDetails}>
                      <AppText style={styles.leadDetailText}>
                        Troca: {lead.hasTradeIn}
                        {lead.downPaymentHint ? ` · Entrada: ${lead.downPaymentHint}` : ""}
                      </AppText>
                      {lead.notes ? (
                        <AppText style={styles.leadNotes}>{lead.notes}</AppText>
                      ) : null}
                    </View>

                    <View style={styles.leadActions}>
                      {meta.next && (
                        <Pressable
                          onPress={() => {
                            hapticSuccess();
                            void updateLeadStatus(lead.id, meta.next!);
                            showToast(`Status atualizado para ${LEAD_STATUS_META[meta.next!].label}.`, "success");
                          }}
                          style={styles.leadNextBtn}
                        >
                          <AppText weight="bold" style={styles.leadNextText}>
                            {meta.nextLabel}
                          </AppText>
                        </Pressable>
                      )}
                      {cleanPhone.length >= 10 && (
                        <Pressable
                          onPress={() => {
                            const fullPhone = cleanPhone.startsWith("55")
                              ? cleanPhone
                              : `55${cleanPhone}`;
                            void Linking.openURL(
                              `https://wa.me/${fullPhone}?text=${encodeURIComponent(
                                `Olá, ${lead.firstName}! Aqui é da Biazini Veículos sobre ${lead.interest}.`
                              )}`
                            );
                          }}
                          style={styles.leadWaBtn}
                        >
                          <Ionicons name="logo-whatsapp" size={16} color="#FFFFFF" />
                        </Pressable>
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </>
        )}

        {/* NEW VEHICLE TAB (ADMIN) */}
        {activeTab === "novo" && session.role === "admin" && (
          <View style={styles.card}>
            <AppText weight="extrabold" style={styles.cardTitle}>
              Cadastrar novo seminovo
            </AppText>

            {/* Photo Preview */}
            <View style={styles.photoPreviewBox}>
              {imageUrl.trim() ? (
                <Image source={{ uri: imageUrl.trim() }} style={styles.photoPreviewImg} contentFit="cover" />
              ) : (
                <View style={styles.photoPreviewEmpty}>
                  <Ionicons name="camera-outline" size={28} color={BIAZINI_COLORS.mutedLight} />
                  <AppText style={styles.photoHint}>
                    Adicione uma foto da câmera, galeria ou URL
                  </AppText>
                </View>
              )}
            </View>

            <View style={styles.demoRow}>
              <Pressable onPress={() => void handlePickPhoto("camera")} style={styles.demoBtn}>
                <Ionicons name="camera-outline" size={16} color={BIAZINI_COLORS.foreground} />
                <AppText weight="bold" style={styles.demoBtnText}>
                  Câmera
                </AppText>
              </Pressable>
              <Pressable onPress={() => void handlePickPhoto("gallery")} style={styles.demoBtn}>
                <Ionicons name="images-outline" size={16} color={BIAZINI_COLORS.foreground} />
                <AppText weight="bold" style={styles.demoBtnText}>
                  Galeria
                </AppText>
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              value={imageUrl}
              onChangeText={setImageUrl}
              placeholder="Ou cole a URL https:// da foto..."
              placeholderTextColor={BIAZINI_COLORS.mutedLight}
            />

            <View style={styles.twoCols}>
              <View style={{ flex: 1 }}>
                <AppText weight="bold" style={styles.inputLabel}>
                  Marca *
                </AppText>
                <TextInput
                  style={styles.input}
                  value={brand}
                  onChangeText={setBrand}
                  placeholder="Fiat"
                  placeholderTextColor={BIAZINI_COLORS.mutedLight}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppText weight="bold" style={styles.inputLabel}>
                  Modelo *
                </AppText>
                <TextInput
                  style={styles.input}
                  value={model}
                  onChangeText={setModel}
                  placeholder="Argo"
                  placeholderTextColor={BIAZINI_COLORS.mutedLight}
                />
              </View>
            </View>

            <View style={styles.twoCols}>
              <View style={{ flex: 1 }}>
                <AppText weight="bold" style={styles.inputLabel}>
                  Versão
                </AppText>
                <TextInput
                  style={styles.input}
                  value={version}
                  onChangeText={setVersion}
                  placeholder="1.3 Drive"
                  placeholderTextColor={BIAZINI_COLORS.mutedLight}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppText weight="bold" style={styles.inputLabel}>
                  Destaque (selo)
                </AppText>
                <TextInput
                  style={styles.input}
                  value={highlight}
                  onChangeText={setHighlight}
                  placeholder="Único dono"
                  placeholderTextColor={BIAZINI_COLORS.mutedLight}
                />
              </View>
            </View>

            <View style={styles.twoCols}>
              <View style={{ flex: 1 }}>
                <AppText weight="bold" style={styles.inputLabel}>
                  Ano
                </AppText>
                <TextInput style={styles.input} value={year} onChangeText={setYear} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText weight="bold" style={styles.inputLabel}>
                  Cor
                </AppText>
                <TextInput style={styles.input} value={color} onChangeText={setColor} />
              </View>
            </View>

            <View style={styles.twoCols}>
              <View style={{ flex: 1 }}>
                <AppText weight="bold" style={styles.inputLabel}>
                  Km
                </AppText>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={formatNumberInput(parseDigits(kmText))}
                  onChangeText={(raw) => setKmText(String(parseDigits(raw)))}
                  placeholder="42.000"
                  placeholderTextColor={BIAZINI_COLORS.mutedLight}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppText weight="bold" style={styles.inputLabel}>
                  Preço (R$)
                </AppText>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={formatCurrencyInput(parseDigits(priceText))}
                  onChangeText={(raw) => setPriceText(String(parseDigits(raw)))}
                  placeholder="R$ 64.900"
                  placeholderTextColor={BIAZINI_COLORS.mutedLight}
                />
              </View>
            </View>

            <AppText weight="bold" style={styles.inputLabel}>
              Categoria
            </AppText>
            <View style={styles.statusRow}>
              {(["Hatch", "Sedan", "SUV", "Utilitário"] as const).map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[styles.statusChip, category === cat && styles.darkChipActive]}
                >
                  <AppText
                    weight="bold"
                    style={[
                      styles.statusChipText,
                      category === cat && { color: "#FFFFFF" },
                    ]}
                  >
                    {cat}
                  </AppText>
                </Pressable>
              ))}
            </View>

            <AppText weight="bold" style={styles.inputLabel}>
              Câmbio
            </AppText>
            <View style={styles.statusRow}>
              {(["Manual", "Automático"] as const).map((tr) => (
                <Pressable
                  key={tr}
                  onPress={() => setTransmission(tr)}
                  style={[styles.statusChip, transmission === tr && styles.darkChipActive]}
                >
                  <AppText
                    weight="bold"
                    style={[
                      styles.statusChipText,
                      transmission === tr && { color: "#FFFFFF" },
                    ]}
                  >
                    {tr}
                  </AppText>
                </Pressable>
              ))}
            </View>

            <AppText weight="bold" style={styles.inputLabel}>
              Combustível
            </AppText>
            <View style={styles.statusRow}>
              {(["Flex", "Gasolina", "Diesel", "Elétrico"] as const).map((f) => (
                <Pressable
                  key={f}
                  onPress={() => setFuel(f)}
                  style={[styles.statusChip, fuel === f && styles.darkChipActive]}
                >
                  <AppText
                    weight="bold"
                    style={[
                      styles.statusChipText,
                      fuel === f && { color: "#FFFFFF" },
                    ]}
                  >
                    {f}
                  </AppText>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => void handleCreateVehicle()}
              disabled={savingVehicle}
              style={styles.primaryBtn}
            >
              <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
              <AppText weight="extrabold" style={styles.primaryBtnText}>
                {savingVehicle ? "Salvando..." : "Publicar veículo no pátio"}
              </AppText>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Register Counter Lead Modal */}
      <Modal
        visible={newLeadOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setNewLeadOpen(false)}
      >
        <View style={styles.root}>
          <View style={styles.modalHeader}>
            <View>
              <AppText weight="extrabold" style={styles.cardTitle}>
                Novo atendimento de balcão
              </AppText>
              <AppText style={styles.subtitle}>
                Registre interessados da loja física ou WhatsApp
              </AppText>
            </View>
            <Pressable
              onPress={() => setNewLeadOpen(false)}
              style={styles.modalCloseBtn}
            >
              <Ionicons name="close" size={20} color={BIAZINI_COLORS.foreground} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.card}>
              <AppText weight="bold" style={styles.inputLabel}>
                Primeiro nome do cliente *
              </AppText>
              <TextInput
                style={styles.input}
                value={leadFirstName}
                onChangeText={setLeadFirstName}
                placeholder="Ex.: Roberto"
                placeholderTextColor={BIAZINI_COLORS.mutedLight}
              />

              <AppText weight="bold" style={styles.inputLabel}>
                WhatsApp / Telefone (opcional)
              </AppText>
              <TextInput
                style={styles.input}
                keyboardType="phone-pad"
                value={leadPhone}
                onChangeText={setLeadPhone}
                placeholder="(11) 99999-0000"
                placeholderTextColor={BIAZINI_COLORS.mutedLight}
              />

              <AppText weight="bold" style={styles.inputLabel}>
                Interesse *
              </AppText>
              <TextInput
                style={styles.input}
                value={leadInterest}
                onChangeText={setLeadInterest}
                placeholder="Ex.: SUV automático até R$ 80 mil"
                placeholderTextColor={BIAZINI_COLORS.mutedLight}
              />

              <AppText weight="bold" style={styles.inputLabel}>
                Carro na troca?
              </AppText>
              <View style={styles.statusRow}>
                {(["Não", "Sim"] as const).map((opt) => (
                  <Pressable
                    key={opt}
                    onPress={() => setLeadTradeIn(opt)}
                    style={[styles.statusChip, leadTradeIn === opt && styles.darkChipActive]}
                  >
                    <AppText
                      weight="bold"
                      style={[
                        styles.statusChipText,
                        leadTradeIn === opt && { color: "#FFFFFF" },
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
                value={leadDownPayment}
                onChangeText={setLeadDownPayment}
                placeholder="Ex.: R$ 15.000"
                placeholderTextColor={BIAZINI_COLORS.mutedLight}
              />

              <Pressable
                onPress={() => void handleCreateCounterLead()}
                style={styles.primaryBtn}
              >
                <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                <AppText weight="extrabold" style={styles.primaryBtnText}>
                  Salvar atendimento
                </AppText>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
  loginContent: {
    paddingBottom: 36,
  },
  loginHero: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    alignItems: "center",
    gap: 10,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  loginLogoBox: {
    backgroundColor: "#000000",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  loginLogo: {
    width: 150,
    height: 52,
  },
  loginHeroTitle: {
    color: "#FFFFFF",
    fontSize: 22,
  },
  loginHeroSub: {
    color: "#D4D4D8",
    fontSize: 13,
    textAlign: "center",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BIAZINI_RADIUS.pill,
  },
  statusPillOk: {
    backgroundColor: "rgba(22,163,74,0.18)",
  },
  statusPillWarn: {
    backgroundColor: "rgba(217,119,6,0.22)",
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusPillText: {
    color: "#F4F4F5",
    fontSize: 11,
  },
  loginBody: {
    padding: 16,
    gap: 12,
  },
  content: {
    padding: 16,
    paddingBottom: 36,
    gap: 12,
  },
  card: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    padding: 16,
    gap: 10,
    ...BIAZINI_SHADOWS.card,
  },
  cardTitle: {
    fontSize: 16,
    color: BIAZINI_COLORS.foreground,
  },
  subtitle: {
    fontSize: 13,
    color: BIAZINI_COLORS.muted,
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
    marginTop: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    borderRadius: BIAZINI_RADIUS.md,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: BIAZINI_FONTS.medium,
    fontSize: 14,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
    color: BIAZINI_COLORS.foreground,
  },
  passwordWrap: {
    position: "relative",
    justifyContent: "center",
  },
  passwordInput: {
    paddingRight: 44,
  },
  eyeBtn: {
    position: "absolute",
    right: 12,
    padding: 4,
  },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: BIAZINI_COLORS.primary,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  secondaryBtn: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  demoRow: {
    flexDirection: "row",
    gap: 8,
  },
  demoBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
    paddingVertical: 11,
  },
  demoBtnText: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
  },
  demoBtnDark: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    paddingVertical: 11,
  },
  demoBtnTextDark: {
    fontSize: 13,
    color: "#FFFFFF",
  },
  serverToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
  },
  serverToggleText: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
  },
  // Workspace
  wsHeader: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  wsUserRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: BIAZINI_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 15,
  },
  roleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  rolePill: {
    backgroundColor: "rgba(220,38,38,0.25)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  rolePillText: {
    color: "#FCA5A5",
    fontSize: 10,
  },
  offlineMini: {
    color: "#FCD34D",
    fontSize: 10,
  },
  wsName: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 1,
  },
  wsIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  wsTabs: {
    flexDirection: "row",
    gap: 8,
  },
  wsTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: BIAZINI_RADIUS.md,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
  },
  wsTabActive: {
    backgroundColor: BIAZINI_COLORS.primary,
  },
  wsTabText: {
    color: "#D4D4D8",
    fontSize: 12,
  },
  wsTabTextActive: {
    color: "#FFFFFF",
  },
  kpiGrid: {
    flexDirection: "row",
    gap: 10,
  },
  kpiDark: {
    flex: 1.5,
    borderRadius: BIAZINI_RADIUS.lg,
    padding: 15,
    justifyContent: "space-between",
  },
  kpiLabelDark: {
    color: "#FCA5A5",
    fontSize: 10,
  },
  kpiValueDark: {
    color: "#FFFFFF",
    fontSize: 21,
    marginTop: 6,
  },
  kpiSubDark: {
    color: "#D4D4D8",
    fontSize: 11,
    marginTop: 6,
  },
  kpiRightCol: {
    flex: 1,
    gap: 8,
  },
  kpiSmall: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    padding: 10,
    justifyContent: "center",
  },
  kpiLabel: {
    color: BIAZINI_COLORS.muted,
    fontSize: 9,
  },
  kpiValue: {
    fontSize: 19,
    marginTop: 2,
  },
  innerSearch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    paddingHorizontal: 12,
    height: 42,
  },
  innerSearchInput: {
    flex: 1,
    fontFamily: BIAZINI_FONTS.medium,
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
  },
  vCard: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    padding: 12,
    gap: 10,
    ...BIAZINI_SHADOWS.card,
  },
  vCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  vThumb: {
    width: 68,
    height: 52,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    alignItems: "center",
    justifyContent: "center",
  },
  vThumbImg: {
    width: "100%",
    height: "100%",
  },
  vName: {
    fontSize: 15,
    color: BIAZINI_COLORS.foreground,
  },
  vMeta: {
    fontSize: 11,
    color: BIAZINI_COLORS.muted,
    marginTop: 1,
  },
  vPrice: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
    marginTop: 2,
  },
  vInstallment: {
    fontSize: 11,
    color: BIAZINI_COLORS.primary,
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  statusChip: {
    flex: 1,
    minWidth: 74,
    borderRadius: BIAZINI_RADIUS.sm,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    paddingVertical: 8,
    alignItems: "center",
    backgroundColor: BIAZINI_COLORS.background,
  },
  darkChipActive: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderColor: BIAZINI_COLORS.surfaceDark,
  },
  statusChipText: {
    fontSize: 11,
    color: BIAZINI_COLORS.foreground,
  },
  // Leads
  leadCard: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    padding: 14,
    gap: 10,
    ...BIAZINI_SHADOWS.card,
  },
  leadTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  leadName: {
    fontSize: 15,
    color: BIAZINI_COLORS.foreground,
  },
  leadInterest: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
    marginTop: 2,
  },
  leadBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BIAZINI_RADIUS.pill,
  },
  leadBadgeText: {
    fontSize: 10,
  },
  leadDetails: {
    gap: 3,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
    padding: 10,
    borderRadius: BIAZINI_RADIUS.sm,
  },
  leadDetailText: {
    fontSize: 12,
    color: BIAZINI_COLORS.foregroundSecondary,
  },
  leadNotes: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
  },
  leadActions: {
    flexDirection: "row",
    gap: 8,
  },
  leadNextBtn: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 10,
    alignItems: "center",
  },
  leadNextText: {
    color: "#FFFFFF",
    fontSize: 12,
  },
  leadWaBtn: {
    width: 42,
    backgroundColor: BIAZINI_COLORS.whatsapp,
    borderRadius: BIAZINI_RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  // New Vehicle Photo
  photoPreviewBox: {
    height: 150,
    borderRadius: BIAZINI_RADIUS.md,
    overflow: "hidden",
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
  },
  photoPreviewImg: {
    width: "100%",
    height: "100%",
  },
  photoPreviewEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  photoHint: {
    fontSize: 12,
    color: BIAZINI_COLORS.muted,
  },
  twoCols: {
    flexDirection: "row",
    gap: 8,
  },
  filterPillsRow: {
    gap: 7,
    paddingVertical: 2,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BIAZINI_RADIUS.pill,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    backgroundColor: BIAZINI_COLORS.surface,
  },
  filterPillActive: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderColor: BIAZINI_COLORS.surfaceDark,
  },
  filterPillText: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
  },
  filterPillTextActive: {
    color: "#FFFFFF",
  },
  shareRowBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: BIAZINI_COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  leadsTopBar: {
    gap: 10,
  },
  addLeadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: BIAZINI_COLORS.primary,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 11,
  },
  addLeadText: {
    color: "#FFFFFF",
    fontSize: 13,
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
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BIAZINI_COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
});
