"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  AppShell,
  Badge,
  Box,
  Button,
  ButtonLink,
  CalculatorIcon,
  Card,
  CarIcon,
  CheckCircleIcon,
  CheckIcon,
  ColumnsIcon,
  CopyIcon,
  CurrencyInput,
  DataTable,
  type DataTableColumn,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Drawer,
  ExternalLinkIcon,
  Heading,
  InboxIcon,
  Input,
  KpiGrid,
  type KpiItem,
  LayoutGridIcon,
  ListIcon,
  LogOutIcon,
  PageHeader,
  SearchIcon,
  SegmentedControl,
  Select,
  ShieldCheckIcon,
  SidebarIcon,
  SidebarNav,
  Span,
  Text,
  WhatsAppIcon,
  useToast,
} from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";
import { LeadsQueuePanel } from "@/components/leads-queue-panel";
import { VehicleCompareDrawer } from "@/components/vehicle-compare-drawer";
import { VehicleGallery } from "@/components/vehicle-gallery";
import { VehicleStatusControl } from "@/components/vehicle-status-control";
import {
  calculateFinancingEstimate,
  FINANCING_TERMS,
  type FinancingTerm,
} from "@/lib/financing";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type { UserSession } from "@/lib/auth";
import type {
  LeadItem,
  PriceRangeKey,
  Vehicle,
  VehicleCategory,
  VehicleStatus,
} from "@/lib/types";

type SellerSection = "vitrine" | "reservados" | "leads" | "calculadora";
type CatalogViewMode = "cards" | "tabela";

const STATUS_LABELS: Record<VehicleStatus, string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};

const STATUS_TONES: Record<VehicleStatus, "success" | "warning" | "neutral"> = {
  disponivel: "success",
  reservado: "warning",
  vendido: "neutral",
};

const CATEGORIES: readonly ("Todas" | VehicleCategory)[] = [
  "Todas",
  "Hatch",
  "Sedan",
  "SUV",
  "Utilitário",
];

function buildCounterProposalText(params: {
  vehicle: Vehicle;
  customerName: string;
  cashDown: number;
  tradeInValue: number;
  months: number;
  financedAmount: number;
  estimatedInstallment: number;
}): string {
  const {
    vehicle,
    customerName,
    cashDown,
    tradeInValue,
    months,
    financedAmount,
    estimatedInstallment,
  } = params;
  const greeting = customerName.trim()
    ? `Olá, ${customerName.trim()}! Segue a condição simulada na Biazini Veículos:`
    : "Olá! Segue a condição simulada na Biazini Veículos:";

  const lines = [
    greeting,
    `*Veículo:* ${vehicle.brand} ${vehicle.model} ${vehicle.version} (${vehicle.year})`,
    `*Valor à vista:* ${formatPriceBRL(vehicle.price)}`,
  ];

  if (cashDown > 0) {
    lines.push(`*Entrada em dinheiro:* ${formatPriceBRL(cashDown)}`);
  }
  if (tradeInValue > 0) {
    lines.push(`*Usado na troca (estimativa):* ${formatPriceBRL(tradeInValue)}`);
  }

  lines.push(
    `*Valor financiado:* ${formatPriceBRL(financedAmount)}`,
    `*Parcela estimada (${months}x):* ${formatPriceBRL(Math.round(estimatedInstallment))}/mês`,
    `*Detalhes:* https://biaziniveiculos.com.br/estoque/${vehicle.slug}`,
    "",
    "Simulação sujeita à análise de crédito bancária e vistoria do veículo na troca."
  );

  return lines.join("\n");
}

export function SellerDashboard({
  initialVehicles,
  initialLeads,
  session,
}: {
  initialVehicles: Vehicle[];
  initialLeads: LeadItem[];
  session: UserSession;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [section, setSection] = useState<SellerSection>("vitrine");
  const [viewMode, setViewMode] = useState<CatalogViewMode>("cards");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [leads, setLeads] = useState<LeadItem[]>(initialLeads);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [categoryFilter, setCategoryFilter] = useState<string>("Todas");
  const [priceFilter, setPriceFilter] = useState<PriceRangeKey>("all");
  const [transmissionFilter, setTransmissionFilter] = useState<string>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Active negotiation vehicle (used by both Drawer and Calculator view)
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [calcVehicleId, setCalcVehicleId] = useState<string>(
    initialVehicles[0]?.id ?? ""
  );

  // Reservation attribution details inside Drawer
  const [reserveCustomerLabel, setReserveCustomerLabel] = useState("");
  const [reserveNotes, setReserveNotes] = useState("");

  // Interactive counter financing + trade-in state
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [cashDownCents, setCashDownCents] = useState("");
  const [cashDownNumeric, setCashDownNumeric] = useState<number>(0);
  const [tradeInCents, setTradeInCents] = useState("");
  const [tradeInNumeric, setTradeInNumeric] = useState<number>(0);
  const [selectedTerm, setSelectedTerm] = useState<FinancingTerm>(48);

  const activeVehicles = useMemo(
    () => vehicles.filter((v) => v.status !== "vendido"),
    [vehicles]
  );
  const availableList = useMemo(
    () => vehicles.filter((v) => v.status === "disponivel"),
    [vehicles]
  );
  const reservedList = useMemo(
    () => vehicles.filter((v) => v.status === "reservado"),
    [vehicles]
  );

  const lowestEntryCar = useMemo(() => {
    if (availableList.length === 0) return null;
    return [...availableList].sort((a, b) => a.price - b.price)[0];
  }, [availableList]);

  const lowestEntryInstallment = useMemo(() => {
    if (!lowestEntryCar) return 0;
    const estimate = calculateFinancingEstimate({
      vehiclePrice: lowestEntryCar.price,
      downPayment: Math.round(lowestEntryCar.price * 0.2),
      months: 48,
    });
    return Math.round(estimate.estimatedInstallment);
  }, [lowestEntryCar]);

  const inspectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === inspectedId) ?? null,
    [vehicles, inspectedId]
  );

  const calculatorVehicle = useMemo(
    () =>
      vehicles.find((v) => v.id === calcVehicleId) ??
      activeVehicles[0] ??
      null,
    [vehicles, calcVehicleId, activeVehicles]
  );

  const activeNegotiationVehicle =
    section === "calculadora" ? calculatorVehicle : inspectedVehicle;

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return activeVehicles.filter((item) => {
      if (section === "reservados" && item.status !== "reservado") {
        return false;
      }
      if (
        section === "vitrine" &&
        statusFilter !== "todos" &&
        item.status !== statusFilter
      ) {
        return false;
      }
      if (categoryFilter !== "Todas" && item.category !== categoryFilter) {
        return false;
      }
      if (
        transmissionFilter !== "todos" &&
        item.transmission !== transmissionFilter
      ) {
        return false;
      }
      if (priceFilter === "up-to-55k" && item.price > 55000) return false;
      if (
        priceFilter === "55k-to-80k" &&
        (item.price <= 55000 || item.price > 80000)
      ) {
        return false;
      }
      if (priceFilter === "above-80k" && item.price <= 80000) return false;

      if (!query) return true;
      return (
        item.brand.toLowerCase().includes(query) ||
        item.model.toLowerCase().includes(query) ||
        item.version.toLowerCase().includes(query) ||
        item.year.toLowerCase().includes(query) ||
        item.color.toLowerCase().includes(query) ||
        item.features.some((f) => f.toLowerCase().includes(query))
      );
    });
  }, [
    activeVehicles,
    section,
    statusFilter,
    categoryFilter,
    priceFilter,
    transmissionFilter,
    searchTerm,
  ]);

  const kpiItems: KpiItem[] = useMemo(
    () => [
      {
        id: "available-now",
        label: "Prontos para vender",
        value: String(availableList.length),
        deltaTone: "positive",
        deltaLabel: "em pátio",
        description: "Disponíveis na vitrine para proposta imediata",
        icon: <CheckCircleIcon className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
      },
      {
        id: "reserved-now",
        label: "Em negociação",
        value: String(reservedList.length),
        deltaTone: reservedList.length > 0 ? "positive" : "neutral",
        deltaLabel: "reservados",
        description: "Aguardando aprovação ou fechamento de ficha",
        icon: <CarIcon className="h-5 w-5 text-amber-600" aria-hidden="true" />,
      },
      {
        id: "lowest-installment",
        label: "Parcela de entrada (48x)",
        value:
          lowestEntryInstallment > 0
            ? `${formatPriceBRL(lowestEntryInstallment)}/mês`
            : "—",
        description: lowestEntryCar
          ? `A partir do ${lowestEntryCar.brand} ${lowestEntryCar.model} (20% entrada)`
          : "Nenhum veículo disponível no momento",
        icon: <CalculatorIcon className="h-5 w-5 text-red-600" aria-hidden="true" />,
      },
    ],
    [
      availableList.length,
      reservedList.length,
      lowestEntryInstallment,
      lowestEntryCar,
    ]
  );

  function initializeSimulatorForVehicle(vehicle: Vehicle) {
    const defaultDown = Math.round(vehicle.price * 0.2);
    setCashDownNumeric(defaultDown);
    setCashDownCents(String(defaultDown * 100));
    setTradeInNumeric(0);
    setTradeInCents("");
    setSelectedTerm(48);
    setReserveCustomerLabel(vehicle.reservation?.customerLabel ?? "");
    setReserveNotes(vehicle.reservation?.notes ?? "");
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        toast({ message: "Você pode comparar até 3 veículos por vez." });
        return prev;
      }
      return [...prev, id];
    });
  }

  const comparedVehicles = useMemo(
    () =>
      compareIds
        .map((id) => vehicles.find((v) => v.id === id))
        .filter((v): v is Vehicle => Boolean(v)),
    [compareIds, vehicles]
  );

  const openLeadsCount = useMemo(
    () => leads.filter((l) => l.status === "novo" || l.status === "em_atendimento").length,
    [leads]
  );

  function openNegotiation(vehicle: Vehicle) {
    initializeSimulatorForVehicle(vehicle);
    setCalcVehicleId(vehicle.id);
    setInspectedId(vehicle.id);
  }

  function openCalculatorPage(vehicle?: Vehicle) {
    const target = vehicle ?? calculatorVehicle ?? activeVehicles[0];
    if (target) {
      initializeSimulatorForVehicle(target);
      setCalcVehicleId(target.id);
    }
    setInspectedId(null);
    setSection("calculadora");
  }

  function applyDownPercentPreset(vehicle: Vehicle, percent: number) {
    const amount = Math.round((vehicle.price * percent) / 100);
    setCashDownNumeric(amount);
    setCashDownCents(amount > 0 ? String(amount * 100) : "");
  }

  async function handleStatusChange(
    id: string,
    nextStatus: VehicleStatus,
    customReservation?: { customerLabel?: string; notes?: string }
  ) {
    setBusyId(id);
    try {
      const bodyPayload: Record<string, unknown> = { status: nextStatus };
      if (nextStatus === "reservado") {
        const label =
          customReservation?.customerLabel !== undefined
            ? customReservation.customerLabel
            : reserveCustomerLabel || customerName;
        const notes =
          customReservation?.notes !== undefined
            ? customReservation.notes
            : reserveNotes;
        bodyPayload.reservation = {
          customerLabel: label.trim() || undefined,
          notes: notes.trim() || undefined,
        };
      }

      const response = await fetch(`/api/vehicles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });
      const payload = (await response.json()) as {
        vehicle?: Vehicle;
        error?: string;
      };

      if (response.ok && payload.vehicle) {
        setVehicles((prev) =>
          prev.map((item) => (item.id === id ? payload.vehicle! : item))
        );
        if (nextStatus === "vendido" && inspectedId === id) {
          setInspectedId(null);
        }
        toast({
          message: `${payload.vehicle.brand} ${payload.vehicle.model} marcado como ${STATUS_LABELS[nextStatus]}.`,
        });
      } else {
        toast({
          message: payload.error ?? "Não foi possível alterar o status.",
          tone: "danger",
        });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function copyProposalText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast({ message: "Resumo copiado para colar no WhatsApp do cliente." });
    } catch {
      toast({
        message: "Não foi possível copiar automaticamente. Use o botão Enviar no WhatsApp.",
        tone: "danger",
      });
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/vendedor/login");
    router.refresh();
  }

  async function handleRevokeAllSessions() {
    await fetch("/api/auth/session", { method: "DELETE" });
    router.push("/vendedor/login");
    router.refresh();
  }

  const activeSimulation = useMemo(() => {
    if (!activeNegotiationVehicle) return null;
    const totalDown = cashDownNumeric + tradeInNumeric;
    const selected = calculateFinancingEstimate({
      vehiclePrice: activeNegotiationVehicle.price,
      downPayment: totalDown,
      months: selectedTerm,
    });
    const comparisons = ([24, 36, 48, 60] as const).map((term) =>
      calculateFinancingEstimate({
        vehiclePrice: activeNegotiationVehicle.price,
        downPayment: totalDown,
        months: term,
      })
    );
    const proposalText = buildCounterProposalText({
      vehicle: activeNegotiationVehicle,
      customerName,
      cashDown: cashDownNumeric,
      tradeInValue: tradeInNumeric,
      months: selectedTerm,
      financedAmount: selected.financedAmount,
      estimatedInstallment: selected.estimatedInstallment,
    });
    const phoneDigits = customerPhone.replace(/\D/g, "");
    const normalizedCustomerPhone =
      phoneDigits.length >= 10
        ? phoneDigits.startsWith("55")
          ? phoneDigits
          : `55${phoneDigits}`
        : "";
    const customerWhatsAppUrl = normalizedCustomerPhone
      ? `https://wa.me/${normalizedCustomerPhone}?text=${encodeURIComponent(proposalText)}`
      : null;

    return {
      totalDown,
      selected,
      comparisons,
      proposalText,
      customerWhatsAppUrl,
    };
  }, [
    activeNegotiationVehicle,
    cashDownNumeric,
    tradeInNumeric,
    selectedTerm,
    customerName,
    customerPhone,
  ]);

  const columns: DataTableColumn<Vehicle>[] = useMemo(
    () => [
      {
        key: "vehicle",
        header: "Veículo (clique para negociar)",
        sortable: true,
        sortValue: (row) => `${row.brand} ${row.model}`,
        cell: (row) => (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => openNegotiation(row)}
            className="h-auto w-full justify-start p-0 text-left no-underline hover:no-underline"
          >
            <Box className="flex items-center gap-3 py-1">
              <Box className="flex h-12 w-18 shrink-0 items-center justify-center overflow-hidden rounded-md border border-zinc-200 bg-zinc-950">
                {row.images[0] ? (
                  <img
                    src={row.images[0]}
                    alt={`${row.brand} ${row.model}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <BrandBadge brand={row.brand} size="sm" />
                )}
              </Box>
              <Box className="min-w-0">
                <Text className="truncate text-sm font-bold text-zinc-950 hover:text-red-600">
                  {row.brand} {row.model}
                </Text>
                <Text className="truncate text-xs text-zinc-500">
                  {row.version || row.category} · {row.year} · {formatKm(row.km)}
                </Text>
              </Box>
            </Box>
          </Button>
        ),
      },
      {
        key: "price",
        header: "Preço / 48x ref.",
        sortable: true,
        numeric: true,
        sortValue: (row) => row.price,
        cell: (row) => {
          const est = calculateFinancingEstimate({
            vehiclePrice: row.price,
            downPayment: Math.round(row.price * 0.2),
            months: 48,
          });
          return (
            <Box className="text-right">
              <Text className="text-sm font-extrabold text-zinc-950">
                {formatPriceBRL(row.price)}
              </Text>
              <Text className="text-[11px] font-medium text-zinc-500">
                ~{formatPriceBRL(Math.round(est.estimatedInstallment))}/mês
              </Text>
            </Box>
          );
        },
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        sortValue: (row) => row.status,
        cell: (row) => (
          <Badge tone={STATUS_TONES[row.status]} appearance="soft">
            {STATUS_LABELS[row.status]}
          </Badge>
        ),
      },
      {
        key: "actions",
        header: "Atendimento",
        align: "right",
        cell: (row) => (
          <Box className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={() => openNegotiation(row)}
            >
              Simular
            </Button>
            {row.status === "disponivel" ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={busyId === row.id}
                onClick={() => handleStatusChange(row.id, "reservado")}
              >
                Reservar
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={busyId === row.id}
                onClick={() => handleStatusChange(row.id, "disponivel")}
              >
                Liberar
              </Button>
            )}
          </Box>
        ),
      },
    ],
    [busyId]
  );

  function renderSimulatorBlock(vehicle: Vehicle) {
    if (!activeSimulation) return null;
    return (
      <Box className="space-y-4">
        {/* Down payment presets */}
        <Box className="space-y-2">
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Atalhos de entrada sobre {formatPriceBRL(vehicle.price)}
          </Text>
          <Box className="flex flex-wrap gap-1.5">
            {[
              { label: "Sem entrada", pct: 0 },
              { label: "20%", pct: 20 },
              { label: "30%", pct: 30 },
              { label: "50%", pct: 50 },
            ].map((preset) => (
              <Button
                key={preset.pct}
                type="button"
                size="sm"
                variant="tertiary"
                onClick={() => applyDownPercentPreset(vehicle, preset.pct)}
              >
                {preset.label}
              </Button>
            ))}
          </Box>
        </Box>

        <Box className="grid gap-3 sm:grid-cols-2">
          <CurrencyInput
            label="Entrada em dinheiro"
            locale="pt-BR"
            currency="BRL"
            value={cashDownCents}
            onValueChange={(_masked, raw) => setCashDownCents(raw)}
            onNumericChange={(val) => setCashDownNumeric(Math.max(0, val))}
            placeholder="R$ 0,00"
          />
          <CurrencyInput
            label="Usado na troca (avaliação)"
            locale="pt-BR"
            currency="BRL"
            value={tradeInCents}
            onValueChange={(_masked, raw) => setTradeInCents(raw)}
            onNumericChange={(val) => setTradeInNumeric(Math.max(0, val))}
            placeholder="R$ 0,00"
          />
        </Box>

        <Box className="space-y-1.5">
          <Text className="text-xs font-semibold text-zinc-700">Prazo do financiamento</Text>
          <SegmentedControl
            label="Escolher prazo em meses"
            size="sm"
            fullWidth
            value={String(selectedTerm)}
            onValueChange={(val) => setSelectedTerm(Number(val) as FinancingTerm)}
            options={FINANCING_TERMS.map((t) => ({
              value: String(t),
              label: `${t}x`,
            }))}
          />
        </Box>

        <Box className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Nome do cliente (opcional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Ex.: Carlos Alberto"
          />
          <Input
            label="WhatsApp do cliente (opcional)"
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="(11) 99999-9999"
          />
        </Box>

        {/* Highlight result card */}
        <Box className="rounded-xl bg-zinc-950 p-4 text-white">
          <Box className="grid grid-cols-3 gap-3 border-b border-zinc-800 pb-3">
            <Box>
              <Text className="text-[11px] uppercase tracking-wider text-zinc-400">
                Entrada total
              </Text>
              <Text className="text-sm font-bold text-white">
                {formatPriceBRL(activeSimulation.selected.downPayment)}
              </Text>
            </Box>
            <Box>
              <Text className="text-[11px] uppercase tracking-wider text-zinc-400">
                Financiado
              </Text>
              <Text className="text-sm font-bold text-white">
                {formatPriceBRL(activeSimulation.selected.financedAmount)}
              </Text>
            </Box>
            <Box className="text-right">
              <Text className="text-[11px] uppercase tracking-wider text-red-400">
                {selectedTerm}x estimadas
              </Text>
              <Text className="text-base font-extrabold text-white">
                {formatPriceBRL(
                  Math.round(activeSimulation.selected.estimatedInstallment)
                )}
              </Text>
            </Box>
          </Box>

          <Box className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {activeSimulation.comparisons.map((cmp) => (
              <Box
                key={cmp.months}
                className={
                  cmp.months === selectedTerm
                    ? "rounded-lg border border-red-500 bg-red-950/50 p-2"
                    : "rounded-lg border border-zinc-800 bg-zinc-900 p-2"
                }
              >
                <Text className="text-[10px] font-semibold uppercase text-zinc-400">
                  {cmp.months}x
                </Text>
                <Text className="text-xs font-extrabold text-white">
                  {formatPriceBRL(Math.round(cmp.estimatedInstallment))}
                </Text>
              </Box>
            ))}
          </Box>
          <Text className="mt-2 text-[11px] text-zinc-400">
            Taxa de referência: 1,99% a.m. · Sujeito à análise de crédito bancária.
          </Text>
        </Box>
      </Box>
    );
  }

  return (
    <AppShell
      maxWidth="wide"
      stickyHeader
      sidebarWidth="md"
      sidebarLabel="Menu do vendedor"
      mobileToggleLabel="Abrir menu"
      mobileCloseLabel="Fechar menu"
      sidebarOpen={mobileSidebarOpen}
      onSidebarOpenChange={setMobileSidebarOpen}
      headerClassName="border-b border-zinc-200 bg-white"
      sidebarClassName={
        desktopSidebarOpen
          ? "lg:block! lg:sticky! lg:top-16! lg:self-start! lg:h-[calc(100dvh-4rem)]! overflow-x-clip border-r border-zinc-200 bg-white lg:[&>div]:flex lg:[&>div]:h-full! lg:[&>div]:max-h-full! lg:[&>div]:flex-col lg:[&>div]:p-0!"
          : "hidden!"
      }
      mainClassName="bg-zinc-50/70"
      header={
        <Box className="flex w-full items-center justify-between gap-4">
          <Box className="flex items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="hidden! lg:inline-flex! min-h-10 min-w-10 px-0!"
              aria-expanded={desktopSidebarOpen}
              aria-label={
                desktopSidebarOpen ? "Fechar menu lateral" : "Abrir menu lateral"
              }
              title={desktopSidebarOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setDesktopSidebarOpen((prev) => !prev)}
            >
              <SidebarIcon className="h-4 w-4" aria-hidden="true" />
            </Button>
            <img
              src="/icon.jpeg"
              alt="Biazini Veículos"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg border border-zinc-200 object-cover"
            />
            <Box>
              <Text className="text-sm font-extrabold tracking-tight text-zinc-950">
                Biazini Veículos — Balcão de Vendas
              </Text>
              <Text className="text-[11px] text-zinc-500">
                {availableList.length} disponíveis · {reservedList.length} em negociação
              </Text>
            </Box>
          </Box>

          <Box className="flex items-center gap-2">
            {comparedVehicles.length > 0 && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                startIcon={<ColumnsIcon className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setCompareOpen(true)}
              >
                Comparar ({comparedVehicles.length}/3)
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              startIcon={<CalculatorIcon className="h-4 w-4" aria-hidden="true" />}
              onClick={() => openCalculatorPage()}
            >
              Calculadora
            </Button>
            <ButtonLink
              href="/estoque"
              target="_blank"
              rel="noopener noreferrer"
              variant="tertiary"
              size="sm"
              startIcon={<ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />}
            >
              Vitrine pública
            </ButtonLink>
          </Box>
        </Box>
      }
      sidebar={
        <SidebarNav
          label="Navegação do vendedor"
          activeId={section}
          onNavigate={() => setMobileSidebarOpen(false)}
          className="w-full! h-full! flex-1 justify-between border-r-0! [&>div:first-child]:flex-1 [&>div:first-child]:gap-6 [&>div:first-child]:overflow-y-auto [&>div:first-child]:p-4 [&>div:last-child]:mt-auto [&>div:last-child]:p-4"
          sections={[
            {
              id: "balcao",
              label: "Atendimento de vendas",
              items: [
                {
                  id: "vitrine",
                  label: "Vitrine de atendimento",
                  icon: <CarIcon className="h-4 w-4" aria-hidden="true" />,
                  badge: (
                    <Badge tone="neutral" appearance="soft">
                      {activeVehicles.length}
                    </Badge>
                  ),
                  onClick: () => setSection("vitrine"),
                },
                {
                  id: "reservados",
                  label: "Em negociação",
                  icon: <CheckCircleIcon className="h-4 w-4" aria-hidden="true" />,
                  badge: (
                    <Badge
                      tone={reservedList.length > 0 ? "warning" : "neutral"}
                      appearance="soft"
                    >
                      {reservedList.length}
                    </Badge>
                  ),
                  onClick: () => setSection("reservados"),
                },
                {
                  id: "leads",
                  label: "Fila de atendimentos",
                  icon: <InboxIcon className="h-4 w-4" aria-hidden="true" />,
                  badge: (
                    <Badge
                      tone={openLeadsCount > 0 ? "danger" : "neutral"}
                      appearance="soft"
                    >
                      {openLeadsCount}
                    </Badge>
                  ),
                  onClick: () => setSection("leads"),
                },
                {
                  id: "calculadora",
                  label: "Calculadora de proposta",
                  icon: <CalculatorIcon className="h-4 w-4" aria-hidden="true" />,
                  onClick: () => openCalculatorPage(),
                },
              ],
            },
          ]}
          footer={
            <Box className="space-y-2.5">
              <Box className="flex items-center gap-2.5 rounded-lg bg-zinc-100 p-2.5">
                <ShieldCheckIcon
                  className="h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <Box className="min-w-0">
                  <Box className="flex items-center gap-1.5">
                    <Text className="truncate text-xs font-bold text-zinc-900">
                      {session.name}
                    </Text>
                    <Badge tone="neutral" appearance="soft">
                      Vendedor
                    </Badge>
                  </Box>
                  <Text className="truncate text-[11px] text-zinc-500">
                    {session.email}
                  </Text>
                </Box>
              </Box>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                startIcon={<LogOutIcon className="h-4 w-4" aria-hidden="true" />}
                onClick={handleLogout}
              >
                Sair do balcão
              </Button>
              <Button
                type="button"
                variant="link"
                size="sm"
                fullWidth
                onClick={handleRevokeAllSessions}
              >
                Revogar todas as sessões
              </Button>
            </Box>
          }
        />
      }
    >
      <Box className="space-y-6">
        {section === "leads" ? (
          <LeadsQueuePanel
            role="vendedor"
            sessionEmail={session.email}
            leads={leads}
            onLeadsChange={setLeads}
            vehicles={activeVehicles}
          />
        ) : section !== "calculadora" ? (
          <>
            <PageHeader
              eyebrow="Visão do vendedor · /vendedor"
              title={
                section === "reservados"
                  ? "Veículos em negociação"
                  : "Vitrine rápida para atendimento"
              }
              description="Filtre pelo perfil que o cliente procura, simule entrada + carro na troca e envie a proposta pronta no WhatsApp."
              bordered
              actions={
                <SegmentedControl
                  label="Modo de visualização"
                  size="sm"
                  value={viewMode}
                  onValueChange={(val) => setViewMode(val as CatalogViewMode)}
                  options={[
                    {
                      value: "cards",
                      label: "Cards",
                      icon: <LayoutGridIcon className="h-3.5 w-3.5" aria-hidden="true" />,
                    },
                    {
                      value: "tabela",
                      label: "Lista",
                      icon: <ListIcon className="h-3.5 w-3.5" aria-hidden="true" />,
                    },
                  ]}
                />
              }
            />

            <KpiGrid
              items={kpiItems}
              columns={{ mobile: 1, tablet: 2, desktop: 3 }}
              ariaLabel="Resumo comercial para atendimento"
            />

            {reservedList.length > 0 && section === "vitrine" && (
              <Alert
                tone="warning"
                title={`${reservedList.length} ${
                  reservedList.length === 1
                    ? "veículo está reservado"
                    : "veículos estão reservados"
                } no pátio`}
              >
                Antes de prometer prazo ou reservar novamente, verifique a ficha de negociação na
                aba Em negociação.
              </Alert>
            )}

            {/* Fast Customer Filter Bar */}
            <Card variant="outlined" className="space-y-4 border-zinc-200 bg-white p-5">
              <Box className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
                <Box className="lg:col-span-5">
                  <Input
                    label="O que o cliente procura?"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Modelo, marca, ano, cor ou opcional..."
                    prefix={<SearchIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
                  />
                </Box>
                <Box className="lg:col-span-3">
                  <Select
                    label="Faixa de valor"
                    value={priceFilter}
                    onValueChange={(v) => setPriceFilter((v ?? "all") as PriceRangeKey)}
                    options={[
                      { label: "Qualquer valor", value: "all" },
                      { label: "Até R$ 55 mil", value: "up-to-55k" },
                      { label: "De R$ 55 mil a R$ 80 mil", value: "55k-to-80k" },
                      { label: "Acima de R$ 80 mil", value: "above-80k" },
                    ]}
                  />
                </Box>
                <Box className="lg:col-span-2">
                  <Select
                    label="Câmbio"
                    value={transmissionFilter}
                    onValueChange={(v) => setTransmissionFilter(v ?? "todos")}
                    options={[
                      { label: "Todos", value: "todos" },
                      { label: "Automático", value: "Automático" },
                      { label: "Manual", value: "Manual" },
                    ]}
                  />
                </Box>
                <Box className="lg:col-span-2">
                  <Select
                    label="Categoria"
                    value={categoryFilter}
                    onValueChange={(v) => setCategoryFilter(v ?? "Todas")}
                    options={CATEGORIES.map((c) => ({ label: c, value: c }))}
                  />
                </Box>
              </Box>

              {section === "vitrine" && (
                <Box className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3">
                  <SegmentedControl
                    label="Disponibilidade"
                    size="sm"
                    value={statusFilter}
                    onValueChange={setStatusFilter}
                    options={[
                      { value: "todos", label: `Ativos (${activeVehicles.length})` },
                      { value: "disponivel", label: `Disponíveis (${availableList.length})` },
                      { value: "reservado", label: `Reservados (${reservedList.length})` },
                    ]}
                  />
                  <Text className="text-xs font-medium text-zinc-500">
                    {filteredVehicles.length} veículo(s) encontrado(s)
                  </Text>
                </Box>
              )}
            </Card>

            {/* Showroom Visual Cards or Compact Table */}
            {viewMode === "cards" ? (
              filteredVehicles.length === 0 ? (
                <Card variant="outlined" className="border-zinc-200 bg-white p-10 text-center">
                  <Heading level={2} className="text-base font-bold text-zinc-900">
                    Nenhum veículo encontrado para esse filtro
                  </Heading>
                  <Text className="mt-1 text-sm text-zinc-500">
                    Limpe a busca ou amplie a faixa de valor para mostrar outras opções ao cliente.
                  </Text>
                </Card>
              ) : (
                <Box className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {filteredVehicles.map((vehicle) => {
                    const ref48 = calculateFinancingEstimate({
                      vehiclePrice: vehicle.price,
                      downPayment: Math.round(vehicle.price * 0.2),
                      months: 48,
                    });

                    return (
                      <Card
                        key={vehicle.id}
                        variant="outlined"
                        className="flex flex-col overflow-hidden border-zinc-200 bg-white transition hover:border-zinc-300"
                      >
                        <Button
                          type="button"
                          variant="link"
                          onClick={() => openNegotiation(vehicle)}
                          className="block h-auto w-full p-0 text-left no-underline hover:no-underline"
                        >
                          <Box className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950">
                            {vehicle.images[0] ? (
                              <img
                                src={vehicle.images[0]}
                                alt={`${vehicle.brand} ${vehicle.model}`}
                                className="h-full w-full object-cover transition duration-300 hover:scale-105"
                              />
                            ) : (
                              <Box className="flex h-full w-full items-center justify-center">
                                <BrandBadge brand={vehicle.brand} size="md" />
                              </Box>
                            )}
                            <Box className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                              <Badge tone={STATUS_TONES[vehicle.status]} appearance="solid">
                                {STATUS_LABELS[vehicle.status]}
                              </Badge>
                              {vehicle.highlight && (
                                <Badge tone="neutral" appearance="solid">
                                  {vehicle.highlight}
                                </Badge>
                              )}
                            </Box>
                          </Box>
                        </Button>

                        <Box className="flex flex-1 flex-col justify-between gap-4 p-5">
                          <Box className="space-y-3">
                            <Box className="flex items-start justify-between gap-2">
                              <Box className="min-w-0">
                                <Button
                                  type="button"
                                  variant="link"
                                  onClick={() => openNegotiation(vehicle)}
                                  className="h-auto p-0 text-left no-underline hover:no-underline"
                                >
                                  <Heading
                                    level={3}
                                    className="truncate text-lg font-extrabold text-zinc-950 hover:text-red-600"
                                  >
                                    {vehicle.brand} {vehicle.model}
                                  </Heading>
                                </Button>
                                <Text className="truncate text-xs text-zinc-500">
                                  {vehicle.version || vehicle.category}
                                </Text>
                              </Box>
                              <Badge tone="neutral" appearance="soft">
                                {vehicle.category}
                              </Badge>
                            </Box>

                            <Text className="text-xs font-medium text-zinc-600">
                              {vehicle.year} · {formatKm(vehicle.km)} · {vehicle.transmission} ·{" "}
                              {vehicle.color}
                            </Text>

                            <Box className="flex items-baseline justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5">
                              <Box>
                                <Text className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                                  À vista
                                </Text>
                                <Text className="text-xl font-extrabold text-zinc-950">
                                  {formatPriceBRL(vehicle.price)}
                                </Text>
                              </Box>
                              <Box className="text-right">
                                <Text className="text-[10px] font-bold uppercase tracking-wider text-red-600">
                                  48x (20% ent.)
                                </Text>
                                <Text className="text-sm font-extrabold text-zinc-900">
                                  ~{formatPriceBRL(Math.round(ref48.estimatedInstallment))}/mês
                                </Text>
                              </Box>
                            </Box>

                            {vehicle.features.length > 0 && (
                              <Box className="flex flex-wrap gap-1.5">
                                {vehicle.features.slice(0, 3).map((feat) => (
                                  <Badge key={feat} tone="neutral" appearance="soft">
                                    {feat}
                                  </Badge>
                                ))}
                              </Box>
                            )}
                          </Box>

                          <Box className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3">
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              className="flex-1 whitespace-nowrap"
                              startIcon={<CalculatorIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                              onClick={() => openNegotiation(vehicle)}
                            >
                              Simular e fechar
                            </Button>
                            {vehicle.status === "disponivel" ? (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={busyId === vehicle.id}
                                onClick={() => handleStatusChange(vehicle.id, "reservado")}
                              >
                                Reservar
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={busyId === vehicle.id}
                                onClick={() => handleStatusChange(vehicle.id, "disponivel")}
                              >
                                Liberar
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant={compareIds.includes(vehicle.id) ? "primary" : "tertiary"}
                              size="sm"
                              aria-label={
                                compareIds.includes(vehicle.id)
                                  ? "Remover da comparação"
                                  : "Adicionar à comparação"
                              }
                              onClick={() => toggleCompare(vehicle.id)}
                            >
                              {compareIds.includes(vehicle.id) ? (
                                <CheckIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <ColumnsIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </Button>
                          </Box>
                        </Box>
                      </Card>
                    );
                  })}
                </Box>
              )
            ) : (
              <Card variant="outlined" className="border-zinc-200 bg-white p-5">
                <DataTable
                  data={filteredVehicles}
                  columns={columns}
                  pageSize={10}
                  striped
                  regionLabel="Veículos disponíveis para atendimento"
                  emptyTitle="Nenhum veículo encontrado"
                  emptyDescription="Ajuste os filtros acima para exibir mais opções."
                />
              </Card>
            )}
          </>
        ) : (
          /* DEDICATED FULL-PAGE COUNTER CALCULATOR */
          <>
            <PageHeader
              eyebrow="Simulador de proposta · /vendedor"
              title="Calculadora rápida de balcão"
              description="Monte condições com entrada em dinheiro, avaliação de usado na troca e comparativo de parcelas para enviar direto no WhatsApp do cliente."
              bordered
              actions={
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setSection("vitrine")}
                >
                  Voltar à vitrine
                </Button>
              }
            />

            {calculatorVehicle && activeSimulation ? (
              <Box className="grid gap-6 lg:grid-cols-12">
                <Card variant="outlined" className="space-y-5 border-zinc-200 bg-white p-6 lg:col-span-7">
                  <Select
                    label="Escolha o veículo da simulação"
                    value={calculatorVehicle.id}
                    onValueChange={(id) => {
                      const next = activeVehicles.find((v) => v.id === id);
                      if (next) {
                        setCalcVehicleId(next.id);
                        initializeSimulatorForVehicle(next);
                      }
                    }}
                    options={activeVehicles.map((v) => ({
                      label: `${v.brand} ${v.model} ${v.year} — ${formatPriceBRL(v.price)} (${STATUS_LABELS[v.status]})`,
                      value: v.id,
                    }))}
                  />

                  {renderSimulatorBlock(calculatorVehicle)}

                  <Box className="flex flex-wrap gap-2 pt-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      className="whitespace-nowrap"
                      startIcon={<CopyIcon className="h-4 w-4" aria-hidden="true" />}
                      onClick={() => copyProposalText(activeSimulation.proposalText)}
                    >
                      Copiar texto da proposta
                    </Button>
                    {activeSimulation.customerWhatsAppUrl && (
                      <ButtonLink
                        href={activeSimulation.customerWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="secondary"
                        size="md"
                        className="whitespace-nowrap"
                        startIcon={<WhatsAppIcon className="h-4 w-4 text-emerald-400" aria-hidden="true" />}
                      >
                        Enviar p/ cliente
                      </ButtonLink>
                    )}
                  </Box>
                </Card>

                <Card variant="outlined" className="space-y-4 border-zinc-200 bg-white p-6 lg:col-span-5">
                  <Box className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950">
                    {calculatorVehicle.images[0] ? (
                      <img
                        src={calculatorVehicle.images[0]}
                        alt={`${calculatorVehicle.brand} ${calculatorVehicle.model}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Box className="flex h-full w-full items-center justify-center">
                        <BrandBadge brand={calculatorVehicle.brand} size="md" />
                      </Box>
                    )}
                  </Box>

                  <Box className="flex items-center justify-between gap-2">
                    <Box>
                      <Heading level={2} className="text-lg font-extrabold text-zinc-950">
                        {calculatorVehicle.brand} {calculatorVehicle.model}
                      </Heading>
                      <Text className="text-xs text-zinc-500">
                        {calculatorVehicle.version} · {calculatorVehicle.year}
                      </Text>
                    </Box>
                    <Badge tone={STATUS_TONES[calculatorVehicle.status]} appearance="soft">
                      {STATUS_LABELS[calculatorVehicle.status]}
                    </Badge>
                  </Box>

                  <VehicleStatusControl
                    status={calculatorVehicle.status}
                    disabled={busyId === calculatorVehicle.id}
                    onChange={(nextStatus) =>
                      handleStatusChange(calculatorVehicle.id, nextStatus)
                    }
                  />

                  <Box className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                    <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                      Prévia do texto para WhatsApp
                    </Text>
                    <Text className="mt-2 whitespace-pre-line text-xs leading-relaxed text-zinc-700">
                      {activeSimulation.proposalText}
                    </Text>
                  </Box>
                </Card>
              </Box>
            ) : (
              <Alert tone="info" title="Sem veículos ativos para simulação">
                Todos os veículos do pátio estão marcados como vendidos no momento.
              </Alert>
            )}
          </>
        )}
      </Box>

      {/* REDESIGNED COUNTER NEGOTIATION & CLOSING DRAWER */}
      <Drawer
        open={inspectedVehicle !== null && section !== "calculadora"}
        onOpenChange={(open) => {
          if (!open) setInspectedId(null);
        }}
        side="right"
        title={
          inspectedVehicle
            ? `${inspectedVehicle.brand} ${inspectedVehicle.model}`
            : "Atendimento de balcão"
        }
        description={
          inspectedVehicle
            ? `${inspectedVehicle.version || inspectedVehicle.category} · ${inspectedVehicle.year} · ${formatKm(inspectedVehicle.km)}`
            : undefined
        }
        footer={
          inspectedVehicle && activeSimulation ? (
            <Box className="flex w-full items-center justify-between gap-2">
              <Button
                type="button"
                variant="primary"
                size="sm"
                className="flex-1 whitespace-nowrap"
                startIcon={<CopyIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => copyProposalText(activeSimulation.proposalText)}
              >
                Copiar proposta
              </Button>
              {activeSimulation.customerWhatsAppUrl && (
                <ButtonLink
                  href={activeSimulation.customerWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="sm"
                  className="whitespace-nowrap"
                  startIcon={<WhatsAppIcon className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />}
                >
                  Enviar p/ cliente
                </ButtonLink>
              )}
              <ButtonLink
                href={`/estoque/${inspectedVehicle.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="tertiary"
                size="sm"
                className="whitespace-nowrap"
                startIcon={<ExternalLinkIcon className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Ver anúncio
              </ButtonLink>
            </Box>
          ) : null
        }
      >
        {inspectedVehicle && (
          <Box className="space-y-5">
            <VehicleGallery
              compact
              images={inspectedVehicle.images}
              brand={inspectedVehicle.brand}
              model={inspectedVehicle.model}
              year={inspectedVehicle.year}
            />

            <Box className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <Box>
                <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Valor de venda
                </Text>
                <Text className="text-2xl font-extrabold text-zinc-950">
                  {formatPriceBRL(inspectedVehicle.price)}
                </Text>
              </Box>
              <Badge tone={STATUS_TONES[inspectedVehicle.status]} appearance="soft">
                {STATUS_LABELS[inspectedVehicle.status]}
              </Badge>
            </Box>

            {/* Unambiguous single status switcher */}
            <VehicleStatusControl
              status={inspectedVehicle.status}
              disabled={busyId === inspectedVehicle.id}
              onChange={(nextStatus) =>
                handleStatusChange(inspectedVehicle.id, nextStatus)
              }
            />

            {/* Reservation attribution & customer lock box */}
            <Box className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
              <Box className="flex items-center justify-between gap-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-zinc-600">
                  Controle de reserva no balcão
                </Text>
                {inspectedVehicle.reservation && (
                  <Badge tone="warning" appearance="soft">
                    Por {inspectedVehicle.reservation.sellerName}
                  </Badge>
                )}
              </Box>

              {inspectedVehicle.status === "reservado" && inspectedVehicle.reservation && (
                <Text className="text-xs text-zinc-600">
                  Reservado em{" "}
                  {new Date(inspectedVehicle.reservation.reservedAt).toLocaleString("pt-BR")}
                  {inspectedVehicle.reservation.customerLabel
                    ? ` para ${inspectedVehicle.reservation.customerLabel}`
                    : ""}
                  .
                </Text>
              )}

              <Box className="grid gap-2.5 sm:grid-cols-2">
                <Input
                  label="Cliente da reserva"
                  value={reserveCustomerLabel}
                  onChange={(e) => setReserveCustomerLabel(e.target.value)}
                  placeholder="Ex.: Marcos Souza"
                />
                <Input
                  label="Validade / sinal"
                  value={reserveNotes}
                  onChange={(e) => setReserveNotes(e.target.value)}
                  placeholder="Ex.: Segura até sexta 18h"
                />
              </Box>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                disabled={busyId === inspectedVehicle.id}
                onClick={() =>
                  handleStatusChange(inspectedVehicle.id, "reservado", {
                    customerLabel: reserveCustomerLabel,
                    notes: reserveNotes,
                  })
                }
              >
                {inspectedVehicle.status === "reservado"
                  ? "Atualizar dados da reserva"
                  : "Reservar com estes dados"}
              </Button>
            </Box>

            {/* Full counter simulator */}
            {renderSimulatorBlock(inspectedVehicle)}

            {/* Talking points / specs */}
            <DescriptionList className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs">
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Ano / Cor</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {inspectedVehicle.year} · {inspectedVehicle.color}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Quilometragem</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {formatKm(inspectedVehicle.km)}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Câmbio / Combustível</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {inspectedVehicle.transmission} · {inspectedVehicle.fuel}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Categoria</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {inspectedVehicle.category}
                </DescriptionDetails>
              </Box>
            </DescriptionList>

            {inspectedVehicle.features.length > 0 && (
              <Box className="space-y-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Argumentos & opcionais do carro
                </Text>
                <Box className="flex flex-wrap gap-1.5">
                  {inspectedVehicle.features.map((feat) => (
                    <Badge key={feat} tone="neutral" appearance="soft">
                      {feat}
                    </Badge>
                  ))}
                </Box>
              </Box>
            )}

            {inspectedVehicle.description && (
              <Box>
                <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Observações comerciais
                </Text>
                <Text className="mt-1 text-sm text-zinc-700">
                  {inspectedVehicle.description}
                </Text>
              </Box>
            )}
          </Box>
        )}
      </Drawer>

      <VehicleCompareDrawer
        open={compareOpen}
        onOpenChange={setCompareOpen}
        vehicles={comparedVehicles}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onClear={() => {
          setCompareIds([]);
          setCompareOpen(false);
        }}
        onSelectVehicle={(vehicle) => openNegotiation(vehicle)}
      />
    </AppShell>
  );
}
