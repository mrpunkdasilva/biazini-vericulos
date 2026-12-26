import React, { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/AppText";
import { BrandMark } from "@/components/BrandMark";
import { SkeletonSimulator } from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { useBiazini } from "@/context/BiaziniContext";
import { resolveVehicleImageSource } from "@/data/seed-vehicles";
import { apiCreateLead } from "@/lib/api";
import {
  calculateFinancingEstimate,
  DEFAULT_MONTHLY_RATE,
  FINANCING_TERMS,
  type FinancingTerm,
} from "@/lib/financing";
import { formatCurrencyInput, formatPriceBRL, parseDigits } from "@/lib/format";
import { hapticImpactLight, hapticSelection, hapticSuccess } from "@/lib/haptics";
import { buildFinancingMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  BIAZINI_COLORS,
  BIAZINI_FONTS,
  BIAZINI_RADIUS,
  BIAZINI_SHADOWS,
} from "@/theme/colors";

const PRESETS = [0, 0.2, 0.3, 0.5] as const;

export default function SimularScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { vehicles, apiBaseUrl, loadingVehicles } = useBiazini();

  const activeVehicles = useMemo(
    () => vehicles.filter((v) => v.status !== "vendido"),
    [vehicles]
  );

  const [selectedId, setSelectedId] = useState<string>("");
  const [downPaymentText, setDownPaymentText] = useState("12000");
  const [months, setMonths] = useState<FinancingTerm>(48);
  const [name, setName] = useState("");
  const [hasTradeIn, setHasTradeIn] = useState<"Não" | "Sim">("Não");
  const [tradeInDetails, setTradeInDetails] = useState("");

  useEffect(() => {
    if (activeVehicles.length === 0) return;
    if (slug) {
      const matched = activeVehicles.find((v) => v.slug === slug);
      if (matched) {
        setSelectedId(matched.id);
        setDownPaymentText(String(Math.round(matched.price * 0.2)));
        return;
      }
    }
    if (!selectedId || !activeVehicles.some((v) => v.id === selectedId)) {
      const first = activeVehicles[0];
      setSelectedId(first.id);
      setDownPaymentText(String(Math.round(first.price * 0.2)));
    }
  }, [activeVehicles, slug, selectedId]);

  const vehicle = useMemo(
    () => activeVehicles.find((v) => v.id === selectedId) ?? activeVehicles[0],
    [activeVehicles, selectedId]
  );

  const downPaymentNumber = parseDigits(downPaymentText);

  const estimate = useMemo(() => {
    if (!vehicle) return null;
    return calculateFinancingEstimate({
      vehiclePrice: vehicle.price,
      downPayment: downPaymentNumber,
      months,
    });
  }, [vehicle, downPaymentNumber, months]);

  const termComparison = useMemo(() => {
    if (!vehicle) return [];
    return FINANCING_TERMS.map((term) =>
      calculateFinancingEstimate({
        vehiclePrice: vehicle.price,
        downPayment: downPaymentNumber,
        months: term,
      })
    );
  }, [vehicle, downPaymentNumber]);

  function adjustDownPayment(delta: number) {
    if (!vehicle) return;
    hapticSelection();
    const next = Math.min(vehicle.price, Math.max(0, downPaymentNumber + delta));
    setDownPaymentText(String(next));
  }

  async function handleSendWhatsApp() {
    if (!vehicle || !estimate) return;
    if (!name.trim()) {
      showToast("Informe seu nome para enviar a simulação.", "warning");
      return;
    }

    void apiCreateLead(apiBaseUrl, {
      firstName: name.trim(),
      interest: `${vehicle.brand} ${vehicle.model} (${vehicle.year})`,
      hasTradeIn,
      downPaymentHint: formatPriceBRL(estimate.downPayment),
      vehicleId: vehicle.id,
      vehicleLabel: `${vehicle.brand} ${vehicle.model} (${vehicle.year})`,
      source: "financiamento_veiculo",
    });

    hapticSuccess();
    showToast("Abrindo simulação no WhatsApp da loja.", "success");
    const msg = buildFinancingMessage({
      name,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      price: vehicle.price,
      downPayment: estimate.downPayment,
      financedAmount: estimate.financedAmount,
      months: estimate.months,
      estimatedInstallment: estimate.estimatedInstallment,
      hasTradeIn,
      tradeInDetails,
    });
    await Linking.openURL(buildWhatsAppUrl(msg));
  }

  if (!vehicle || !estimate) {
    return (
      <View style={[styles.emptyWrap, { paddingTop: insets.top }]}>
        <Ionicons name="calculator-outline" size={38} color={BIAZINI_COLORS.mutedLight} />
        <AppText weight="bold" style={styles.emptyText}>
          Nenhum veículo disponível para simular.
        </AppText>
      </View>
    );
  }

  const downPct =
    vehicle.price > 0 ? Math.min(100, Math.round((estimate.downPayment / vehicle.price) * 100)) : 0;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <AppText weight="extrabold" style={styles.headerTitle}>
          Simulador de crédito
        </AppText>
        <AppText weight="medium" style={styles.headerSub}>
          Estimativa imediata · sujeita à análise bancária
        </AppText>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        {loadingVehicles ? (
          <SkeletonSimulator />
        ) : (
        <>
        {/* Visual Vehicle Selector */}
        <AppText weight="extrabold" style={styles.sectionLabel}>
          1. Escolha o seminovo
        </AppText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.vehicleRow}
        >
          {activeVehicles.map((item) => {
            const active = item.id === vehicle.id;
            const img = resolveVehicleImageSource(item.images[0], apiBaseUrl);
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  hapticSelection();
                  setSelectedId(item.id);
                  setDownPaymentText(String(Math.round(item.price * 0.2)));
                }}
                style={[styles.vChip, active && styles.vChipActive]}
              >
                <View style={styles.vChipMedia}>
                  {img ? (
                    <Image
                      source={img}
                      style={styles.vChipImg}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                    />
                  ) : (
                    <View style={styles.vChipPlaceholder}>
                      <BrandMark brand={item.brand} size="sm" />
                    </View>
                  )}
                </View>
                <View style={styles.vChipBody}>
                  <AppText
                    weight="extrabold"
                    style={[styles.vChipTitle, active && styles.vChipTextActive]}
                    numberOfLines={1}
                  >
                    {item.brand} {item.model}
                  </AppText>
                  <AppText
                    weight="bold"
                    style={[styles.vChipPrice, active && styles.vChipPriceActive]}
                  >
                    {formatPriceBRL(item.price)}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Live Result Summary */}
        <LinearGradient
          colors={["#09090B", "#18181B", "#261010"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <View style={styles.summaryTop}>
            <View>
              <AppText weight="bold" style={styles.summaryLabel}>
                PARCELA ESTIMADA ({months}X)
              </AppText>
              <AppText weight="extrabold" style={styles.summaryInstallment}>
                {formatPriceBRL(estimate.estimatedInstallment)}
                <AppText weight="semibold" style={styles.perMonth}>
                  /mês
                </AppText>
              </AppText>
            </View>
            <View style={styles.summaryRight}>
              <AppText weight="bold" style={styles.summarySubLabel}>
                FINANCIADO
              </AppText>
              <AppText weight="extrabold" style={styles.summaryFinanced}>
                {formatPriceBRL(estimate.financedAmount)}
              </AppText>
            </View>
          </View>

          {/* Proportion bar */}
          <View style={styles.barWrap}>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${downPct}%` }]} />
            </View>
            <View style={styles.barLegend}>
              <AppText weight="semibold" style={styles.barLegendText}>
                Entrada: {formatPriceBRL(estimate.downPayment)} ({downPct}%)
              </AppText>
              <AppText weight="semibold" style={styles.barLegendText}>
                Taxa ref.: {(DEFAULT_MONTHLY_RATE * 100).toFixed(2).replace(".", ",")}% a.m.
              </AppText>
            </View>
          </View>
        </LinearGradient>

        {/* Controls Card */}
        <View style={styles.formCard}>
          <AppText weight="extrabold" style={styles.sectionLabel}>
            2. Ajuste entrada e prazo
          </AppText>

          <AppText weight="bold" style={styles.inputLabel}>
            Entrada em reais (R$)
          </AppText>
          <View style={styles.stepperRow}>
            <Pressable
              onPress={() => adjustDownPayment(-2000)}
              style={styles.stepBtn}
              accessibilityLabel="Reduzir entrada em R$ 2.000"
            >
              <Ionicons name="remove" size={18} color={BIAZINI_COLORS.foreground} />
            </Pressable>
            <TextInput
              style={[styles.input, styles.stepperInput]}
              keyboardType="numeric"
              value={formatCurrencyInput(downPaymentNumber)}
              onChangeText={(raw) => setDownPaymentText(String(parseDigits(raw)))}
              placeholder="R$ 0"
              placeholderTextColor={BIAZINI_COLORS.mutedLight}
            />
            <Pressable
              onPress={() => adjustDownPayment(2000)}
              style={styles.stepBtn}
              accessibilityLabel="Aumentar entrada em R$ 2.000"
            >
              <Ionicons name="add" size={18} color={BIAZINI_COLORS.foreground} />
            </Pressable>
          </View>

          <View style={styles.presetRow}>
            {PRESETS.map((ratio) => {
              const val = Math.round(vehicle.price * ratio);
              const label = ratio === 0 ? "Sem entrada" : `${Math.round(ratio * 100)}%`;
              const isSelected = Math.abs(estimate.downPayment - val) < 100;
              return (
                <Pressable
                  key={ratio}
                  onPress={() => {
                    hapticSelection();
                    setDownPaymentText(String(val));
                  }}
                  style={[styles.presetBtn, isSelected && styles.presetBtnActive]}
                >
                  <AppText
                    weight="bold"
                    style={[
                      styles.presetBtnText,
                      isSelected && styles.presetBtnTextActive,
                    ]}
                  >
                    {label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <AppText weight="bold" style={styles.inputLabel}>
            Prazo (meses)
          </AppText>
          <View style={styles.termsRow}>
            {FINANCING_TERMS.map((term) => {
              const active = months === term;
              return (
                <Pressable
                  key={term}
                  onPress={() => {
                    hapticSelection();
                    setMonths(term);
                  }}
                  style={[styles.termBtn, active && styles.termBtnActive]}
                >
                  <AppText
                    weight="bold"
                    style={[styles.termBtnText, active && styles.termBtnTextActive]}
                  >
                    {term}x
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          {/* Term comparison matrix */}
          <View style={styles.compareGrid}>
            {termComparison.map((row) => {
              const selected = row.months === months;
              return (
                <Pressable
                  key={row.months}
                  onPress={() => {
                    hapticSelection();
                    setMonths(row.months);
                  }}
                  style={[styles.compareCell, selected && styles.compareCellActive]}
                >
                  <AppText
                    weight="bold"
                    style={[styles.compareTerm, selected && { color: "#FCA5A5" }]}
                  >
                    {row.months}x
                  </AppText>
                  <AppText
                    weight="extrabold"
                    style={[styles.compareInstallment, selected && { color: "#FFFFFF" }]}
                  >
                    {formatPriceBRL(row.estimatedInstallment)}
                  </AppText>
                  <AppText
                    style={[styles.compareTotal, selected && { color: "#D4D4D8" }]}
                  >
                    total {formatPriceBRL(row.totalPayable)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Contact Card */}
        <View style={styles.formCard}>
          <AppText weight="extrabold" style={styles.sectionLabel}>
            3. Receba a proposta oficial
          </AppText>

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
            Tem carro na troca?
          </AppText>
          <View style={styles.termsRow}>
            {(["Não", "Sim"] as const).map((opt) => (
              <Pressable
                key={opt}
                onPress={() => {
                  hapticSelection();
                  setHasTradeIn(opt);
                }}
                style={[styles.termBtn, hasTradeIn === opt && styles.termBtnActive]}
              >
                <AppText
                  weight="bold"
                  style={[
                    styles.termBtnText,
                    hasTradeIn === opt && styles.termBtnTextActive,
                  ]}
                >
                  {opt}
                </AppText>
              </Pressable>
            ))}
          </View>

          {hasTradeIn === "Sim" && (
            <>
              <AppText weight="bold" style={styles.inputLabel}>
                Modelo, ano e km do seu usado
              </AppText>
              <TextInput
                style={styles.input}
                value={tradeInDetails}
                onChangeText={setTradeInDetails}
                placeholder="Ex.: Gol 1.6 2018, 72 mil km"
                placeholderTextColor={BIAZINI_COLORS.mutedLight}
              />
            </>
          )}

          <Pressable
            onPress={() => {
              hapticImpactLight();
              void handleSendWhatsApp();
            }}
            style={styles.submitBtn}
          >
            <Ionicons name="logo-whatsapp" size={19} color="#FFFFFF" />
            <AppText weight="extrabold" style={styles.submitBtnText}>
              Enviar simulação no WhatsApp
            </AppText>
          </Pressable>

          <AppText style={styles.note}>
            Não solicitamos CPF no app (LGPD). Valores estimativos para referência inicial.
          </AppText>
        </View>
        </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingBottom: 14,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
  },
  headerSub: {
    color: "#A1A1AA",
    fontSize: 12,
    marginTop: 2,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 10,
  },
  emptyText: {
    fontSize: 15,
    color: BIAZINI_COLORS.muted,
  },
  sectionLabel: {
    fontSize: 14,
    color: BIAZINI_COLORS.foreground,
  },
  vehicleRow: {
    gap: 10,
    paddingVertical: 2,
  },
  vChip: {
    width: 154,
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.lg,
    borderWidth: 1.5,
    borderColor: BIAZINI_COLORS.borderSubtle,
    overflow: "hidden",
    ...BIAZINI_SHADOWS.card,
  },
  vChipActive: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderColor: BIAZINI_COLORS.primary,
  },
  vChipMedia: {
    height: 76,
    backgroundColor: BIAZINI_COLORS.surfaceDark,
  },
  vChipImg: {
    width: "100%",
    height: "100%",
  },
  vChipPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  vChipBody: {
    padding: 10,
  },
  vChipTitle: {
    fontSize: 12,
    color: BIAZINI_COLORS.foreground,
  },
  vChipPrice: {
    fontSize: 12,
    color: BIAZINI_COLORS.primary,
    marginTop: 2,
  },
  vChipTextActive: {
    color: "#FFFFFF",
  },
  vChipPriceActive: {
    color: "#FCA5A5",
  },
  summaryCard: {
    borderRadius: BIAZINI_RADIUS.xl,
    padding: 18,
    gap: 14,
    ...BIAZINI_SHADOWS.elevated,
  },
  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  summaryLabel: {
    color: "#FCA5A5",
    fontSize: 10,
    letterSpacing: 0.4,
  },
  summaryInstallment: {
    color: "#FFFFFF",
    fontSize: 28,
    marginTop: 2,
  },
  perMonth: {
    color: "#D4D4D8",
    fontSize: 13,
  },
  summaryRight: {
    alignItems: "flex-end",
  },
  summarySubLabel: {
    color: "#A1A1AA",
    fontSize: 10,
  },
  summaryFinanced: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 2,
  },
  barWrap: {
    gap: 7,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.16)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: BIAZINI_COLORS.primary,
  },
  barLegend: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  barLegendText: {
    color: "#D4D4D8",
    fontSize: 11,
  },
  formCard: {
    backgroundColor: BIAZINI_COLORS.surface,
    borderRadius: BIAZINI_RADIUS.xl,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    padding: 16,
    gap: 10,
    ...BIAZINI_SHADOWS.card,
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
    paddingVertical: 11,
    fontFamily: BIAZINI_FONTS.semibold,
    fontSize: 15,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
    color: BIAZINI_COLORS.foreground,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepperInput: {
    flex: 1,
    textAlign: "center",
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    backgroundColor: BIAZINI_COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  presetRow: {
    flexDirection: "row",
    gap: 6,
  },
  presetBtn: {
    flex: 1,
    backgroundColor: BIAZINI_COLORS.background,
    borderRadius: BIAZINI_RADIUS.sm,
    paddingVertical: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
  },
  presetBtnActive: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderColor: BIAZINI_COLORS.surfaceDark,
  },
  presetBtnText: {
    fontSize: 11,
    color: BIAZINI_COLORS.foreground,
  },
  presetBtnTextActive: {
    color: "#FFFFFF",
  },
  termsRow: {
    flexDirection: "row",
    gap: 7,
  },
  termBtn: {
    flex: 1,
    borderRadius: BIAZINI_RADIUS.md,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.border,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: BIAZINI_COLORS.surface,
  },
  termBtnActive: {
    backgroundColor: BIAZINI_COLORS.primary,
    borderColor: BIAZINI_COLORS.primary,
  },
  termBtnText: {
    fontSize: 13,
    color: BIAZINI_COLORS.foreground,
  },
  termBtnTextActive: {
    color: "#FFFFFF",
  },
  compareGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  compareCell: {
    width: "48.5%",
    flexGrow: 1,
    backgroundColor: BIAZINI_COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: BIAZINI_COLORS.borderSubtle,
    borderRadius: BIAZINI_RADIUS.md,
    padding: 10,
    gap: 2,
  },
  compareCellActive: {
    backgroundColor: BIAZINI_COLORS.surfaceDark,
    borderColor: BIAZINI_COLORS.primary,
  },
  compareTerm: {
    fontSize: 11,
    color: BIAZINI_COLORS.primary,
  },
  compareInstallment: {
    fontSize: 15,
    color: BIAZINI_COLORS.foreground,
  },
  compareTotal: {
    fontSize: 10,
    color: BIAZINI_COLORS.muted,
  },
  submitBtn: {
    marginTop: 6,
    backgroundColor: BIAZINI_COLORS.whatsapp,
    borderRadius: BIAZINI_RADIUS.md,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
  },
  note: {
    fontSize: 11,
    color: BIAZINI_COLORS.muted,
    textAlign: "center",
    lineHeight: 16,
  },
});
