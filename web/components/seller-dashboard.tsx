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
  Card,
  CarIcon,
  CheckCircleIcon,
  CurrencyInput,
  DataTable,
  type DataTableColumn,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Drawer,
  ExternalLinkIcon,
  Heading,
  Input,
  KpiGrid,
  type KpiItem,
  LogOutIcon,
  PageHeader,
  SearchIcon,
  SegmentedControl,
  ShieldCheckIcon,
  SidebarIcon,
  SidebarNav,
  Span,
  Text,
  UserIcon,
  WhatsAppIcon,
  useToast,
} from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";
import { calculateFinancingEstimate } from "@/lib/financing";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type { UserSession } from "@/lib/auth";
import type { Vehicle, VehicleStatus } from "@/lib/types";
import { buildVehicleInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

type SellerSection = "vitrine" | "reservados";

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

export function SellerDashboard({
  initialVehicles,
  session,
}: {
  initialVehicles: Vehicle[];
  session: UserSession;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [section, setSection] = useState<SellerSection>("vitrine");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);

  // Quick counter financing simulator state inside drawer
  const [customDownCents, setCustomDownCents] = useState("");
  const [customDownNumeric, setCustomDownNumeric] = useState<number | null>(null);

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

  const lowestEntryPrice = useMemo(() => {
    if (availableList.length === 0) return 0;
    return Math.min(...availableList.map((v) => v.price));
  }, [availableList]);

  const inspectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === inspectedId) ?? null,
    [vehicles, inspectedId]
  );

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return activeVehicles.filter((item) => {
      if (section === "reservados" && item.status !== "reservado") {
        return false;
      }
      if (section === "vitrine" && statusFilter !== "todos" && item.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.brand.toLowerCase().includes(query) ||
        item.model.toLowerCase().includes(query) ||
        item.version.toLowerCase().includes(query) ||
        item.year.toLowerCase().includes(query) ||
        item.color.toLowerCase().includes(query)
      );
    });
  }, [activeVehicles, section, statusFilter, searchTerm]);

  const kpiItems: KpiItem[] = useMemo(
    () => [
      {
        id: "available-now",
        label: "Disponíveis no pátio",
        value: String(availableList.length),
        deltaTone: "positive",
        deltaLabel: "prontos para venda",
        description: "Visíveis ao cliente na vitrine pública",
        icon: <CheckCircleIcon className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
      },
      {
        id: "reserved-now",
        label: "Em negociação (Reservados)",
        value: String(reservedList.length),
        deltaTone: reservedList.length > 0 ? "positive" : "neutral",
        deltaLabel: "ficha / sinal ativo",
        description: "Confirme antes de prometer entrega",
        icon: <CarIcon className="h-5 w-5 text-amber-600" aria-hidden="true" />,
      },
      {
        id: "entry-price",
        label: "Menor valor disponível",
        value: lowestEntryPrice > 0 ? formatPriceBRL(lowestEntryPrice) : "—",
        description: "Referência rápida para atendimento de entrada",
        icon: <UserIcon className="h-5 w-5 text-red-600" aria-hidden="true" />,
      },
    ],
    [availableList.length, reservedList.length, lowestEntryPrice]
  );

  function openInspection(vehicle: Vehicle) {
    const defaultDown = Math.round(vehicle.price * 0.2);
    setCustomDownNumeric(defaultDown);
    setCustomDownCents(String(defaultDown * 100));
    setInspectedId(vehicle.id);
  }

  async function handleStatusChange(id: string, nextStatus: VehicleStatus) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/vehicles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = (await response.json()) as { vehicle?: Vehicle; error?: string };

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
        });
      }
    } finally {
      setBusyId(null);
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

  const columns: DataTableColumn<Vehicle>[] = useMemo(
    () => [
      {
        key: "vehicle",
        header: "Veículo (clique para abrir detalhes)",
        sortable: true,
        sortValue: (row) => `${row.brand} ${row.model}`,
        cell: (row) => (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => openInspection(row)}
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
                  {row.version || row.category} · {row.color}
                </Text>
              </Box>
            </Box>
          </Button>
        ),
      },
      {
        key: "year",
        header: "Ano",
        sortable: true,
        sortValue: (row) => row.year,
        cell: (row) => <Span className="text-sm text-zinc-700">{row.year}</Span>,
      },
      {
        key: "km",
        header: "Km / Câmbio",
        sortable: true,
        sortValue: (row) => row.km,
        cell: (row) => (
          <Box>
            <Text className="text-sm font-medium text-zinc-800">{formatKm(row.km)}</Text>
            <Text className="text-xs text-zinc-500">
              {row.transmission} · {row.fuel}
            </Text>
          </Box>
        ),
      },
      {
        key: "price",
        header: "Preço",
        sortable: true,
        numeric: true,
        sortValue: (row) => row.price,
        cell: (row) => (
          <Span className="text-sm font-extrabold text-zinc-950">
            {formatPriceBRL(row.price)}
          </Span>
        ),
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
        header: "Balcão",
        align: "right",
        cell: (row) => (
          <Box className="flex items-center justify-end gap-1.5">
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
            <Button
              type="button"
              size="sm"
              variant="primary"
              disabled={busyId === row.id}
              onClick={() => handleStatusChange(row.id, "vendido")}
            >
              Vendido
            </Button>
          </Box>
        ),
      },
    ],
    [busyId]
  );

  const drawerEstimate = useMemo(() => {
    if (!inspectedVehicle) return null;
    const down = customDownNumeric ?? Math.round(inspectedVehicle.price * 0.2);
    return calculateFinancingEstimate({
      vehiclePrice: inspectedVehicle.price,
      downPayment: down,
      months: 48,
    });
  }, [inspectedVehicle, customDownNumeric]);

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
              aria-label={desktopSidebarOpen ? "Fechar menu lateral" : "Abrir menu lateral"}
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
                Atendimento comercial · {availableList.length} disponíveis e {reservedList.length} reservados
              </Text>
            </Box>
          </Box>

          <Box className="flex items-center gap-2">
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
              label: "Atendimento comercial",
              items: [
                {
                  id: "vitrine",
                  label: "Estoque para venda",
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
              ],
            },
          ]}
          footer={
            <Box className="space-y-2.5">
              <Box className="flex items-center gap-2.5 rounded-lg bg-zinc-100 p-2.5">
                <ShieldCheckIcon className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <Box className="min-w-0">
                  <Box className="flex items-center gap-1.5">
                    <Text className="truncate text-xs font-bold text-zinc-900">
                      {session.name}
                    </Text>
                    <Badge tone="neutral" appearance="soft">
                      Vendedor
                    </Badge>
                  </Box>
                  <Text className="truncate text-[11px] text-zinc-500">{session.email}</Text>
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
        <PageHeader
          eyebrow="Visão de vendedor"
          title={
            section === "reservados"
              ? "Veículos em negociação"
              : "Estoque disponível para atendimento"
          }
          description="Clique sobre qualquer veículo para abrir a ficha técnica, simular parcelas no balcão ou enviar proposta pelo WhatsApp."
          bordered
        />

        <KpiGrid
          items={kpiItems}
          columns={{ mobile: 1, tablet: 2, desktop: 3 }}
          ariaLabel="Resumo de veículos para atendimento"
        />

        {reservedList.length > 0 && (
          <Alert
            tone="warning"
            title={`${reservedList.length} ${
              reservedList.length === 1 ? "veículo está reservado" : "veículos estão reservados"
            } em negociação`}
          >
            Confirme com o cliente ou com a gerência antes de fechar nova proposta para esses
            veículos.
          </Alert>
        )}

        <Card variant="outlined" className="space-y-4 border-zinc-200 bg-white p-5">
          <Box className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {section === "vitrine" ? (
              <SegmentedControl
                label="Filtrar por disponibilidade"
                size="sm"
                value={statusFilter}
                onValueChange={setStatusFilter}
                options={[
                  { value: "todos", label: `Ativos (${activeVehicles.length})` },
                  { value: "disponivel", label: `Disponíveis (${availableList.length})` },
                  { value: "reservado", label: `Reservados (${reservedList.length})` },
                ]}
              />
            ) : (
              <Text className="text-sm font-semibold text-zinc-700">
                Mostrando {filteredVehicles.length} veículo(s) reservado(s)
              </Text>
            )}

            <Box className="w-full lg:w-80">
              <Input
                label="Buscar no estoque"
                hideLabel
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar marca, modelo, ano ou cor..."
                prefix={<SearchIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
              />
            </Box>
          </Box>

          <DataTable
            data={filteredVehicles}
            columns={columns}
            pageSize={10}
            striped
            regionLabel="Veículos disponíveis para atendimento"
            emptyTitle="Nenhum veículo encontrado"
            emptyDescription="Ajuste o filtro ou o termo de busca."
          />
        </Card>
      </Box>

      {/* COUNTER INSPECTION & SIMULATION DRAWER */}
      <Drawer
        open={inspectedVehicle !== null}
        onOpenChange={(open) => {
          if (!open) setInspectedId(null);
        }}
        side="right"
        title={
          inspectedVehicle
            ? `${inspectedVehicle.brand} ${inspectedVehicle.model}`
            : "Detalhes do veículo"
        }
        description={
          inspectedVehicle
            ? `${inspectedVehicle.version || inspectedVehicle.category} · ${inspectedVehicle.year}`
            : undefined
        }
        footer={
          inspectedVehicle ? (
            <Box className="flex w-full flex-wrap items-center justify-between gap-2">
              <ButtonLink
                href={buildWhatsAppUrl(
                  buildVehicleInquiryMessage({
                    brand: inspectedVehicle.brand,
                    model: inspectedVehicle.model,
                    year: inspectedVehicle.year,
                    price: inspectedVehicle.price,
                    slug: inspectedVehicle.slug,
                  })
                )}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
                startIcon={<WhatsAppIcon className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
              >
                Abrir WhatsApp
              </ButtonLink>
              <ButtonLink
                href={`/estoque/${inspectedVehicle.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="tertiary"
                size="sm"
                startIcon={<ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />}
              >
                Ver página pública
              </ButtonLink>
            </Box>
          ) : null
        }
      >
        {inspectedVehicle && drawerEstimate && (
          <Box className="space-y-5">
            <Box className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950">
              {inspectedVehicle.images[0] ? (
                <img
                  src={inspectedVehicle.images[0]}
                  alt={`${inspectedVehicle.brand} ${inspectedVehicle.model}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Box className="flex h-full w-full items-center justify-center">
                  <BrandBadge brand={inspectedVehicle.brand} size="md" />
                </Box>
              )}
            </Box>

            <Box className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <Box>
                <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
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

            {/* Quick status actions */}
            <Box className="grid grid-cols-3 gap-2">
              <Button
                type="button"
                size="sm"
                variant={inspectedVehicle.status === "disponivel" ? "primary" : "secondary"}
                disabled={busyId === inspectedVehicle.id}
                onClick={() => handleStatusChange(inspectedVehicle.id, "disponivel")}
              >
                Disponível
              </Button>
              <Button
                type="button"
                size="sm"
                variant={inspectedVehicle.status === "reservado" ? "primary" : "secondary"}
                disabled={busyId === inspectedVehicle.id}
                onClick={() => handleStatusChange(inspectedVehicle.id, "reservado")}
              >
                Reservar
              </Button>
              <Button
                type="button"
                size="sm"
                variant="primary"
                disabled={busyId === inspectedVehicle.id}
                onClick={() => handleStatusChange(inspectedVehicle.id, "vendido")}
              >
                Vendido
              </Button>
            </Box>

            {/* Counter financing calculator */}
            <Box className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
              <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Simulação rápida de balcão (48x · 1,99% a.m.)
              </Text>
              <CurrencyInput
                label="Entrada do cliente"
                locale="pt-BR"
                currency="BRL"
                value={customDownCents}
                onValueChange={(_masked, raw) => setCustomDownCents(raw)}
                onNumericChange={(val) => setCustomDownNumeric(Math.max(0, val))}
                placeholder="R$ 0,00"
              />
              <Box className="flex items-baseline justify-between rounded-lg bg-zinc-950 p-3">
                <Box>
                  <Text className="text-[11px] uppercase tracking-wider text-zinc-400">
                    Financiado
                  </Text>
                  <Text className="text-sm font-bold text-white">
                    {formatPriceBRL(drawerEstimate.financedAmount)}
                  </Text>
                </Box>
                <Box className="text-right">
                  <Text className="text-[11px] uppercase tracking-wider text-zinc-400">
                    48x estimadas
                  </Text>
                  <Text className="text-base font-extrabold text-white">
                    {formatPriceBRL(Math.round(drawerEstimate.estimatedInstallment))}/mês
                  </Text>
                </Box>
              </Box>
            </Box>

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

            {inspectedVehicle.description && (
              <Box>
                <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Observações do veículo
                </Text>
                <Text className="mt-1 text-sm text-zinc-700">{inspectedVehicle.description}</Text>
              </Box>
            )}
          </Box>
        )}
      </Drawer>
    </AppShell>
  );
}
