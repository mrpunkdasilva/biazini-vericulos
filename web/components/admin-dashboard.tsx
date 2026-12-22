"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  Aside,
  Badge,
  Box,
  Button,
  ButtonLink,
  Card,
  CarIcon,
  CheckCircleIcon,
  CloseIcon,
  CurrencyInput,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  DollarSignIcon,
  ExternalLinkIcon,
  Heading,
  Input,
  LayoutGridIcon,
  LogOutIcon,
  PlusIcon,
  SearchIcon,
  Select,
  ShieldCheckIcon,
  Span,
  Text,
  TrashIcon,
} from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type {
  Vehicle,
  VehicleCategory,
  VehicleFuel,
  VehicleStatus,
  VehicleTransmission,
} from "@/lib/types";

type AdminTab = "overview" | "inventory" | "form" | "detail";

const CATEGORIES: readonly VehicleCategory[] = ["Hatch", "Sedan", "SUV", "Utilitário"];

const STATUS_LABELS: Record<VehicleStatus, string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};

const STATUS_BADGE_TONE: Record<VehicleStatus, "success" | "warning" | "neutral"> = {
  disponivel: "success",
  reservado: "warning",
  vendido: "neutral",
};

export function AdminDashboard({
  initialVehicles,
  adminEmail,
}: {
  initialVehicles: Vehicle[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [statusFilter, setStatusFilter] = useState<"todos" | VehicleStatus>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) ?? null,
    [vehicles, selectedVehicleId]
  );

  // Form state (used for both create and edit)
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [version, setVersion] = useState("");
  const [year, setYear] = useState("2022/2022");
  const [km, setKm] = useState("45000");
  const [priceCents, setPriceCents] = useState("");
  const [priceNumeric, setPriceNumeric] = useState(0);
  const [color, setColor] = useState("Prata");
  const [category, setCategory] = useState<VehicleCategory>("Hatch");
  const [transmission, setTransmission] = useState<VehicleTransmission>("Manual");
  const [fuel, setFuel] = useState<VehicleFuel>("Flex");
  const [status, setStatus] = useState<VehicleStatus>("disponivel");
  const [highlight, setHighlight] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const availableVehicles = useMemo(
    () => vehicles.filter((v) => v.status === "disponivel"),
    [vehicles]
  );
  const reservedVehicles = useMemo(
    () => vehicles.filter((v) => v.status === "reservado"),
    [vehicles]
  );
  const soldVehicles = useMemo(() => vehicles.filter((v) => v.status === "vendido"), [vehicles]);

  const activeInventory = useMemo(
    () => vehicles.filter((v) => v.status !== "vendido"),
    [vehicles]
  );

  const inventoryValue = useMemo(
    () => activeInventory.reduce((acc, item) => acc + item.price, 0),
    [activeInventory]
  );

  const averageTicket = useMemo(
    () => (activeInventory.length > 0 ? Math.round(inventoryValue / activeInventory.length) : 0),
    [activeInventory.length, inventoryValue]
  );

  const categoryBreakdown = useMemo(
    () =>
      CATEGORIES.map((cat) => {
        const count = activeInventory.filter((v) => v.category === cat).length;
        const pct = activeInventory.length > 0 ? Math.round((count / activeInventory.length) * 100) : 0;
        return { category: cat, count, pct };
      }),
    [activeInventory]
  );

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      if (statusFilter !== "todos" && vehicle.status !== statusFilter) return false;
      if (!query) return true;
      return `${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.year} ${vehicle.color}`
        .toLowerCase()
        .includes(query);
    });
  }, [vehicles, statusFilter, searchTerm]);

  function resetForm() {
    setEditingId(null);
    setBrand("");
    setModel("");
    setVersion("");
    setYear("2022/2022");
    setKm("45000");
    setPriceCents("");
    setPriceNumeric(0);
    setColor("Prata");
    setCategory("Hatch");
    setTransmission("Manual");
    setFuel("Flex");
    setStatus("disponivel");
    setHighlight("");
    setDescription("");
    setImageUrl("");
  }

  function openNewVehicleForm() {
    resetForm();
    setFeedback(null);
    setActiveTab("form");
  }

  function openDetailView(vehicle: Vehicle) {
    setSelectedVehicleId(vehicle.id);
    setFeedback(null);
    setActiveTab("detail");
  }

  function openEditVehicleForm(vehicle: Vehicle) {
    setEditingId(vehicle.id);
    setBrand(vehicle.brand);
    setModel(vehicle.model);
    setVersion(vehicle.version);
    setYear(vehicle.year);
    setKm(String(vehicle.km));
    setPriceNumeric(vehicle.price);
    setPriceCents(String(Math.round(vehicle.price * 100)));
    setColor(vehicle.color);
    setCategory(vehicle.category);
    setTransmission(vehicle.transmission);
    setFuel(vehicle.fuel);
    setStatus(vehicle.status);
    setHighlight(vehicle.highlight ?? "");
    setDescription(vehicle.description ?? "");
    setImageUrl(vehicle.images[0] ?? "");
    setFeedback(null);
    setActiveTab("form");
  }

  async function handleSubmitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const payload = {
        brand,
        model,
        version,
        year,
        km: Number(km),
        price: Math.round(priceNumeric),
        color,
        category,
        transmission,
        fuel,
        status,
        highlight: highlight || undefined,
        description: description || undefined,
        images: imageUrl.trim() ? [imageUrl.trim()] : [],
      };

      const isEditing = editingId !== null;
      const endpoint = isEditing ? `/api/vehicles/${editingId}` : "/api/vehicles";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = (await response.json()) as { error?: string };
        setFeedback({
          type: "error",
          text: err.error ?? "Erro ao salvar veículo. Verifique os campos.",
        });
        return;
      }

      const data = (await response.json()) as { vehicle: Vehicle };
      if (isEditing) {
        setVehicles((prev) =>
          prev.map((item) => (item.id === editingId ? data.vehicle : item))
        );
        setFeedback({
          type: "success",
          text: `${data.vehicle.brand} ${data.vehicle.model} atualizado com sucesso.`,
        });
      } else {
        setVehicles((prev) => [data.vehicle, ...prev]);
        setFeedback({
          type: "success",
          text: `${data.vehicle.brand} ${data.vehicle.model} publicado no catálogo.`,
        });
      }

      resetForm();
      setActiveTab("inventory");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, nextStatus: VehicleStatus) {
    setBusyId(id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/vehicles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.ok) {
        const data = (await response.json()) as { vehicle: Vehicle };
        setVehicles((prev) => prev.map((item) => (item.id === id ? data.vehicle : item)));
        setFeedback({
          type: "success",
          text: `${data.vehicle.brand} ${data.vehicle.model} marcado como ${STATUS_LABELS[nextStatus]}.`,
        });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, label: string) {
    setBusyId(id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
      if (response.ok) {
        setVehicles((prev) => prev.filter((item) => item.id !== id));
        if (selectedVehicleId === id) {
          setSelectedVehicleId(null);
          setActiveTab("inventory");
        }
        setFeedback({ type: "success", text: `${label} removido do estoque.` });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleRevokeAllSessions() {
    await fetch("/api/auth/session", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  function navItemClass(tab: AdminTab): string {
    const isActive = activeTab === tab;
    return isActive
      ? "justify-start whitespace-nowrap !border-red-600 !bg-red-600 !text-white hover:!bg-red-700"
      : "justify-start whitespace-nowrap !border-transparent !bg-transparent !text-zinc-300 hover:!bg-zinc-800 hover:!text-white";
  }

  function renderVehicleCard(vehicle: Vehicle) {
    const label = `${vehicle.brand} ${vehicle.model}`;
    return (
      <Box
        key={vehicle.id}
        className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm lg:flex-row lg:items-center lg:justify-between"
      >
        <Box className="flex items-center gap-4">
          <Box className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950">
            {vehicle.images[0] ? (
              <img
                src={vehicle.images[0]}
                alt={label}
                className="h-full w-full object-cover"
              />
            ) : (
              <BrandBadge brand={vehicle.brand} size="sm" />
            )}
          </Box>

          <Box className="min-w-0">
            <Box className="flex flex-wrap items-center gap-2">
              <Span className="text-base font-extrabold text-zinc-950">{label}</Span>
              <Badge tone="neutral" appearance="soft">
                {vehicle.year}
              </Badge>
              <Badge tone={STATUS_BADGE_TONE[vehicle.status]} appearance="soft">
                {STATUS_LABELS[vehicle.status]}
              </Badge>
            </Box>
            <Text className="mt-0.5 text-xs text-zinc-500">
              {vehicle.version || "Versão padrão"} · {formatKm(vehicle.km)} · {vehicle.transmission}{" "}
              · {vehicle.fuel} · {vehicle.color}
            </Text>
            <Text className="mt-1.5 text-lg font-extrabold text-zinc-950">
              {formatPriceBRL(vehicle.price)}
            </Text>
          </Box>
        </Box>

        <Box className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3 lg:border-t-0 lg:pt-0">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => openEditVehicleForm(vehicle)}
          >
            Editar
          </Button>
          <Button
            type="button"
            variant="tertiary"
            size="sm"
            onClick={() => openDetailView(vehicle)}
          >
            Ver
          </Button>
          {vehicle.status !== "disponivel" && (
            <Button
              type="button"
              size="sm"
              variant="tertiary"
              disabled={busyId === vehicle.id}
              onClick={() => handleStatusChange(vehicle.id, "disponivel")}
            >
              Ativar
            </Button>
          )}
          {vehicle.status !== "reservado" && (
            <Button
              type="button"
              size="sm"
              variant="tertiary"
              disabled={busyId === vehicle.id}
              onClick={() => handleStatusChange(vehicle.id, "reservado")}
            >
              Reservar
            </Button>
          )}
          {vehicle.status !== "vendido" && (
            <Button
              type="button"
              size="sm"
              variant="primary"
              disabled={busyId === vehicle.id}
              onClick={() => handleStatusChange(vehicle.id, "vendido")}
            >
              Vendido
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="danger"
            disabled={busyId === vehicle.id}
            aria-label={`Excluir ${label}`}
            onClick={() => handleDelete(vehicle.id, label)}
          >
            <TrashIcon className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="flex min-h-screen flex-1 flex-col bg-zinc-100 lg:flex-row">
      {/* Sidebar */}
      <Aside className="flex flex-col justify-between border-b border-zinc-800 bg-zinc-950 p-4 text-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-5">
        <Box>
          <Box className="mb-5 flex items-center gap-3 px-1">
            <img
              src="/icon.jpeg"
              alt="Biazini Veículos"
              width={40}
              height={40}
              className="h-10 w-10 rounded-lg border border-zinc-800 object-cover"
            />
            <Box>
              <Text className="text-sm font-extrabold tracking-tight text-white">
                Biazini Veículos
              </Text>
              <Text className="text-[11px] font-medium text-red-400">Painel Administrativo</Text>
            </Box>
          </Box>

          <Box className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col">
            <Button
              type="button"
              size="sm"
              fullWidth
              variant="tertiary"
              startIcon={<LayoutGridIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={() => setActiveTab("overview")}
              className={navItemClass("overview")}
            >
              Visão geral
            </Button>
            <Button
              type="button"
              size="sm"
              fullWidth
              variant="tertiary"
              startIcon={<CarIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={() => setActiveTab("inventory")}
              className={navItemClass("inventory")}
            >
              Estoque ({vehicles.length})
            </Button>
            <Button
              type="button"
              size="sm"
              fullWidth
              variant="tertiary"
              startIcon={<PlusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={openNewVehicleForm}
              className={navItemClass("form")}
            >
              {editingId ? "Editando veículo" : "Novo veículo"}
            </Button>
          </Box>
        </Box>

        {/* Session & links footer */}
        <Box className="mt-6 hidden space-y-2.5 border-t border-zinc-800 pt-4 lg:block">
          <Box className="flex items-center gap-2.5 rounded-lg bg-zinc-900 px-3 py-2.5">
            <Box className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-red-400">
              <ShieldCheckIcon className="h-4 w-4" aria-hidden="true" />
            </Box>
            <Box className="min-w-0">
              <Text className="text-[11px] font-semibold text-white">Sessão segura</Text>
              <Text className="truncate text-[10px] text-zinc-400">{adminEmail}</Text>
            </Box>
          </Box>

          <ButtonLink
            href="/"
            variant="tertiary"
            size="sm"
            fullWidth
            startIcon={<ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />}
            className="!border-zinc-800 !bg-zinc-900 !text-zinc-200 hover:!bg-zinc-800"
          >
            Abrir site público
          </ButtonLink>
          <Button
            type="button"
            variant="tertiary"
            size="sm"
            fullWidth
            startIcon={<LogOutIcon className="h-4 w-4" aria-hidden="true" />}
            onClick={handleLogout}
            className="!border-transparent !bg-transparent !text-zinc-300 hover:!bg-zinc-900 hover:!text-white"
          >
            Sair do painel
          </Button>
          <Button
            type="button"
            variant="link"
            size="sm"
            fullWidth
            onClick={handleRevokeAllSessions}
            className="!text-[11px] !text-zinc-500 hover:!text-red-400"
          >
            Encerrar todas as sessões
          </Button>
        </Box>
      </Aside>

      {/* Main area */}
      <Box className="flex flex-1 flex-col">
        {/* Topbar */}
        <Box className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-5 py-4 sm:px-8">
          <Box>
            <Heading level={1} className="text-xl font-extrabold tracking-tight text-zinc-950">
              {activeTab === "overview" && "Visão geral do pátio"}
              {activeTab === "inventory" && "Gerenciar estoque"}
              {activeTab === "detail" &&
                (selectedVehicle
                  ? `${selectedVehicle.brand} ${selectedVehicle.model}`
                  : "Detalhes do veículo")}
              {activeTab === "form" && (editingId ? "Editar veículo" : "Cadastrar novo veículo")}
            </Heading>
            <Text className="text-xs text-zinc-500">
              {activeTab === "overview" &&
                `${activeInventory.length} veículos ativos · Ticket médio ${formatPriceBRL(averageTicket)}`}
              {activeTab === "inventory" &&
                `${filteredVehicles.length} exibidos de ${vehicles.length} cadastrados`}
              {activeTab === "detail" && "Visão interna do administrador sobre o veículo"}
              {activeTab === "form" &&
                "Alterações refletem imediatamente no catálogo público /estoque"}
            </Text>
          </Box>

          <Box className="flex items-center gap-2">
            {activeTab !== "form" && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                startIcon={<PlusIcon className="h-4 w-4" aria-hidden="true" />}
                onClick={openNewVehicleForm}
              >
                Novo veículo
              </Button>
            )}
            <Box className="flex gap-1.5 lg:hidden">
              <ButtonLink href="/" variant="secondary" size="sm">
                Site
              </ButtonLink>
              <Button type="button" variant="tertiary" size="sm" onClick={handleLogout}>
                Sair
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Content */}
        <Box className="flex-1 space-y-6 p-5 sm:p-8">
          {feedback && (
            <Card
              variant="outlined"
              className={`flex items-center justify-between gap-3 p-4 ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-red-200 bg-red-50"
              }`}
            >
              <Text
                className={`flex items-center gap-2 text-sm font-medium ${
                  feedback.type === "success" ? "text-emerald-800" : "text-red-800"
                }`}
              >
                <CheckCircleIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {feedback.text}
              </Text>
              <Button
                type="button"
                variant="link"
                size="sm"
                aria-label="Fechar aviso"
                onClick={() => setFeedback(null)}
              >
                <CloseIcon className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Card>
          )}

          {/* Tab 1: Overview */}
          {activeTab === "overview" && (
            <Box className="space-y-6">
              <Box className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card variant="outlined" className="border-zinc-200 bg-white p-5">
                  <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Disponíveis
                  </Text>
                  <Text className="mt-2 text-3xl font-extrabold text-emerald-700">
                    {availableVehicles.length}
                  </Text>
                  <Text className="mt-1 text-xs text-zinc-500">Visíveis no catálogo público</Text>
                </Card>

                <Card variant="outlined" className="border-zinc-200 bg-white p-5">
                  <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Reservados
                  </Text>
                  <Text className="mt-2 text-3xl font-extrabold text-amber-600">
                    {reservedVehicles.length}
                  </Text>
                  <Text className="mt-1 text-xs text-zinc-500">Em negociação ativa</Text>
                </Card>

                <Card variant="outlined" className="border-zinc-200 bg-white p-5">
                  <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Vendidos
                  </Text>
                  <Text className="mt-2 text-3xl font-extrabold text-zinc-700">
                    {soldVehicles.length}
                  </Text>
                  <Text className="mt-1 text-xs text-zinc-500">Ocultos da vitrine</Text>
                </Card>

                <Card variant="outlined" className="border-zinc-900 bg-zinc-950 p-5 text-white">
                  <Text className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-400">
                    <DollarSignIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    Capital em pátio
                  </Text>
                  <Text className="mt-2 text-2xl font-extrabold text-white">
                    {formatPriceBRL(inventoryValue)}
                  </Text>
                  <Text className="mt-1 text-xs text-zinc-400">
                    Ticket médio: {formatPriceBRL(averageTicket)}
                  </Text>
                </Card>
              </Box>

              {/* Breakdown by category */}
              <Card variant="outlined" className="border-zinc-200 bg-white p-6">
                <Heading level={2} className="text-base font-bold text-zinc-950">
                  Distribuição do estoque ativo por categoria
                </Heading>
                <Box className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {categoryBreakdown.map((item) => (
                    <Box key={item.category} className="rounded-lg bg-zinc-50 p-4">
                      <Box className="flex items-center justify-between text-sm">
                        <Span className="font-semibold text-zinc-800">{item.category}</Span>
                        <Span className="font-bold text-zinc-950">{item.count}</Span>
                      </Box>
                      <Box className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                        <Box
                          className="h-full rounded-full bg-red-600 transition-all"
                          style={{ width: `${item.pct}%` }}
                        />
                      </Box>
                      <Text className="mt-1.5 text-[11px] text-zinc-500">{item.pct}% do pátio</Text>
                    </Box>
                  ))}
                </Box>
              </Card>

              {/* Recent vehicles */}
              <Card variant="outlined" className="border-zinc-200 bg-white p-6">
                <Box className="mb-4 flex items-center justify-between gap-2">
                  <Heading level={2} className="text-base font-bold text-zinc-950">
                    Últimas atualizações no estoque
                  </Heading>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() => setActiveTab("inventory")}
                  >
                    Ver todos ({vehicles.length})
                  </Button>
                </Box>
                <Box className="space-y-3">{vehicles.slice(0, 4).map(renderVehicleCard)}</Box>
              </Card>
            </Box>
          )}

          {/* Tab 2: Inventory */}
          {activeTab === "inventory" && (
            <Card variant="outlined" className="border-zinc-200 bg-white p-5 sm:p-6">
              <Box className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <Box className="flex flex-wrap gap-2">
                  {(["todos", "disponivel", "reservado", "vendido"] as const).map((item) => (
                    <Button
                      key={item}
                      type="button"
                      size="sm"
                      variant={statusFilter === item ? "primary" : "tertiary"}
                      onClick={() => setStatusFilter(item)}
                    >
                      {item === "todos" ? "Todos" : STATUS_LABELS[item]}
                    </Button>
                  ))}
                </Box>

                <Box className="w-full md:w-72">
                  <Input
                    label="Buscar no estoque"
                    hideLabel
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar marca, modelo ou cor..."
                    prefix={<SearchIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
                  />
                </Box>
              </Box>

              {filteredVehicles.length === 0 ? (
                <Box className="rounded-xl border border-dashed border-zinc-300 py-12 text-center">
                  <Text className="text-sm font-medium text-zinc-600">
                    Nenhum veículo encontrado para este filtro.
                  </Text>
                </Box>
              ) : (
                <Box className="space-y-3">{filteredVehicles.map(renderVehicleCard)}</Box>
              )}
            </Card>
          )}

          {/* Tab 3: Admin Vehicle Detail View */}
          {activeTab === "detail" && selectedVehicle && (
            <Box className="space-y-6">
              <Box className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="tertiary"
                  size="sm"
                  startIcon={<ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setActiveTab("inventory")}
                >
                  Voltar ao estoque
                </Button>

                <Box className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditVehicleForm(selectedVehicle)}
                  >
                    Editar veículo
                  </Button>
                  <ButtonLink
                    href={`/estoque/${selectedVehicle.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="tertiary"
                    size="sm"
                    startIcon={<ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />}
                  >
                    Abrir anúncio público
                  </ButtonLink>
                </Box>
              </Box>

              <Box className="grid gap-6 xl:grid-cols-12">
                <Card
                  variant="outlined"
                  className="overflow-hidden border-zinc-200 bg-white xl:col-span-7"
                >
                  <Box className="flex aspect-[16/10] w-full items-center justify-center bg-zinc-950">
                    {selectedVehicle.images[0] ? (
                      <img
                        src={selectedVehicle.images[0]}
                        alt={`${selectedVehicle.brand} ${selectedVehicle.model}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <BrandBadge brand={selectedVehicle.brand} size="lg" />
                    )}
                  </Box>
                  <Box className="p-6">
                    <Box className="flex flex-wrap items-center gap-2">
                      <Badge tone={STATUS_BADGE_TONE[selectedVehicle.status]} appearance="soft">
                        {STATUS_LABELS[selectedVehicle.status]}
                      </Badge>
                      <Badge tone="neutral" appearance="soft">
                        {selectedVehicle.category}
                      </Badge>
                      <Badge tone="neutral" appearance="soft">
                        {selectedVehicle.year}
                      </Badge>
                      {selectedVehicle.highlight && (
                        <Badge tone="danger" appearance="soft">
                          {selectedVehicle.highlight}
                        </Badge>
                      )}
                    </Box>

                    <Heading level={2} className="mt-4 text-2xl font-extrabold text-zinc-950">
                      {selectedVehicle.brand} {selectedVehicle.model}
                    </Heading>
                    <Text className="text-sm text-zinc-500">{selectedVehicle.version}</Text>
                    <Text className="mt-3 text-3xl font-extrabold text-zinc-950">
                      {formatPriceBRL(selectedVehicle.price)}
                    </Text>

                    {selectedVehicle.description && (
                      <Box className="mt-5 border-t border-zinc-100 pt-4">
                        <Text className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                          Descrição
                        </Text>
                        <Text className="mt-1.5 text-sm leading-relaxed text-zinc-700">
                          {selectedVehicle.description}
                        </Text>
                      </Box>
                    )}

                    {selectedVehicle.features.length > 0 && (
                      <Box className="mt-5 border-t border-zinc-100 pt-4">
                        <Text className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                          Opcionais cadastrados
                        </Text>
                        <Box className="mt-2 flex flex-wrap gap-2">
                          {selectedVehicle.features.map((feat) => (
                            <Badge key={feat} tone="neutral" appearance="soft">
                              {feat}
                            </Badge>
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Card>

                <Box className="space-y-6 xl:col-span-5">
                  <Card variant="outlined" className="border-zinc-200 bg-white p-6">
                    <Heading level={2} className="text-sm font-bold uppercase tracking-wide text-zinc-500">
                      Dados internos e técnicos
                    </Heading>
                    <DescriptionList className="mt-4 space-y-3 text-sm">
                      <Box className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                        <DescriptionTerm className="text-zinc-500">ID interno</DescriptionTerm>
                        <DescriptionDetails className="font-mono text-xs text-zinc-900">
                          {selectedVehicle.id}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                        <DescriptionTerm className="text-zinc-500">Slug</DescriptionTerm>
                        <DescriptionDetails className="font-mono text-xs text-zinc-900">
                          {selectedVehicle.slug}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                        <DescriptionTerm className="text-zinc-500">Quilometragem</DescriptionTerm>
                        <DescriptionDetails className="font-semibold text-zinc-900">
                          {formatKm(selectedVehicle.km)}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                        <DescriptionTerm className="text-zinc-500">Câmbio</DescriptionTerm>
                        <DescriptionDetails className="font-semibold text-zinc-900">
                          {selectedVehicle.transmission}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                        <DescriptionTerm className="text-zinc-500">Combustível</DescriptionTerm>
                        <DescriptionDetails className="font-semibold text-zinc-900">
                          {selectedVehicle.fuel}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                        <DescriptionTerm className="text-zinc-500">Cor</DescriptionTerm>
                        <DescriptionDetails className="font-semibold text-zinc-900">
                          {selectedVehicle.color}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex justify-between gap-4 border-b border-zinc-100 pb-2">
                        <DescriptionTerm className="text-zinc-500">Cadastrado em</DescriptionTerm>
                        <DescriptionDetails className="text-xs text-zinc-700">
                          {new Date(selectedVehicle.createdAt).toLocaleString("pt-BR")}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex justify-between gap-4">
                        <DescriptionTerm className="text-zinc-500">Última atualização</DescriptionTerm>
                        <DescriptionDetails className="text-xs text-zinc-700">
                          {new Date(selectedVehicle.updatedAt).toLocaleString("pt-BR")}
                        </DescriptionDetails>
                      </Box>
                    </DescriptionList>
                  </Card>

                  <Card variant="outlined" className="border-zinc-200 bg-white p-6">
                    <Heading level={2} className="text-sm font-bold uppercase tracking-wide text-zinc-500">
                      Ações rápidas de status
                    </Heading>
                    <Box className="mt-4 flex flex-col gap-2">
                      {selectedVehicle.status !== "disponivel" && (
                        <Button
                          type="button"
                          variant="secondary"
                          fullWidth
                          disabled={busyId === selectedVehicle.id}
                          onClick={() => handleStatusChange(selectedVehicle.id, "disponivel")}
                        >
                          Marcar como Disponível
                        </Button>
                      )}
                      {selectedVehicle.status !== "reservado" && (
                        <Button
                          type="button"
                          variant="tertiary"
                          fullWidth
                          disabled={busyId === selectedVehicle.id}
                          onClick={() => handleStatusChange(selectedVehicle.id, "reservado")}
                        >
                          Marcar como Reservado
                        </Button>
                      )}
                      {selectedVehicle.status !== "vendido" && (
                        <Button
                          type="button"
                          variant="primary"
                          fullWidth
                          disabled={busyId === selectedVehicle.id}
                          onClick={() => handleStatusChange(selectedVehicle.id, "vendido")}
                        >
                          Marcar como Vendido
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="danger"
                        fullWidth
                        disabled={busyId === selectedVehicle.id}
                        startIcon={<TrashIcon className="h-4 w-4" aria-hidden="true" />}
                        onClick={() =>
                          handleDelete(
                            selectedVehicle.id,
                            `${selectedVehicle.brand} ${selectedVehicle.model}`
                          )
                        }
                      >
                        Excluir veículo
                      </Button>
                    </Box>
                  </Card>
                </Box>
              </Box>
            </Box>
          )}

          {/* Tab 4: Create / Edit form */}
          {activeTab === "form" && (
            <Box className="grid gap-6 xl:grid-cols-12">
              <Card
                variant="outlined"
                className="border-zinc-200 bg-white p-6 xl:col-span-8"
              >
                <form onSubmit={handleSubmitForm} className="space-y-6">
                  <Box>
                    <Heading level={2} className="text-sm font-bold uppercase tracking-wide text-zinc-500">
                      Dados do veículo
                    </Heading>
                    <Box className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <Input
                        label="Marca"
                        required
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        placeholder="Ex.: Hyundai"
                      />
                      <Input
                        label="Modelo"
                        required
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        placeholder="Ex.: HB20"
                      />
                      <Input
                        label="Versão"
                        value={version}
                        onChange={(e) => setVersion(e.target.value)}
                        placeholder="Ex.: 1.0 Comfort Plus"
                      />
                      <Input
                        label="Ano"
                        required
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        placeholder="2022/2022"
                      />
                      <Input
                        label="Quilometragem"
                        type="number"
                        min={0}
                        value={km}
                        onChange={(e) => setKm(e.target.value)}
                      />
                      <Input
                        label="Cor"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                      />
                      <Select
                        label="Categoria"
                        value={category}
                        onValueChange={(value) => setCategory((value ?? "Hatch") as VehicleCategory)}
                        options={CATEGORIES.map((c) => ({ label: c, value: c }))}
                      />
                      <Select
                        label="Câmbio"
                        value={transmission}
                        onValueChange={(value) =>
                          setTransmission((value ?? "Manual") as VehicleTransmission)
                        }
                        options={[
                          { label: "Manual", value: "Manual" },
                          { label: "Automático", value: "Automático" },
                        ]}
                      />
                      <Select
                        label="Combustível"
                        value={fuel}
                        onValueChange={(value) => setFuel((value ?? "Flex") as VehicleFuel)}
                        options={[
                          { label: "Flex", value: "Flex" },
                          { label: "Gasolina", value: "Gasolina" },
                          { label: "Diesel", value: "Diesel" },
                          { label: "Elétrico", value: "Elétrico" },
                        ]}
                      />
                    </Box>
                  </Box>

                  <Box className="border-t border-zinc-100 pt-5">
                    <Heading level={2} className="text-sm font-bold uppercase tracking-wide text-zinc-500">
                      Preço, status e mídia
                    </Heading>
                    <Box className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <CurrencyInput
                        label="Preço de venda"
                        locale="pt-BR"
                        currency="BRL"
                        required
                        value={priceCents}
                        onValueChange={(_masked, raw) => setPriceCents(raw)}
                        onNumericChange={(val) => setPriceNumeric(Math.max(0, val))}
                        placeholder="R$ 0,00"
                      />
                      <Select
                        label="Status"
                        value={status}
                        onValueChange={(value) =>
                          setStatus((value ?? "disponivel") as VehicleStatus)
                        }
                        options={[
                          { label: "Disponível", value: "disponivel" },
                          { label: "Reservado", value: "reservado" },
                          { label: "Vendido", value: "vendido" },
                        ]}
                      />
                      <Input
                        label="Destaque (badge)"
                        value={highlight}
                        onChange={(e) => setHighlight(e.target.value)}
                        placeholder="Ex.: Baixa km"
                      />
                      <Box className="sm:col-span-2 lg:col-span-3">
                        <Input
                          label="URL ou caminho da foto"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="/vehicles/foto.jpg ou https://..."
                          hint="Use caminhos relativos em /public/vehicles/ ou URLs https:// seguras."
                        />
                      </Box>
                      <Box className="sm:col-span-2 lg:col-span-3">
                        <Input
                          label="Descrição"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Estado de conservação, diferenciais e histórico"
                        />
                      </Box>
                    </Box>
                  </Box>

                  <Box className="flex flex-wrap gap-2 border-t border-zinc-100 pt-5">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={submitting}
                      startIcon={<PlusIcon className="h-4 w-4" aria-hidden="true" />}
                    >
                      {editingId ? "Salvar alterações" : "Publicar veículo"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      onClick={() => {
                        resetForm();
                        setActiveTab("inventory");
                      }}
                    >
                      Cancelar
                    </Button>
                  </Box>
                </form>
              </Card>

              {/* Live preview card */}
              <Card variant="outlined" className="h-fit overflow-hidden border-zinc-200 bg-white xl:col-span-4">
                <Box className="border-b border-zinc-100 px-5 py-3">
                  <Text className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                    Prévia na vitrine
                  </Text>
                </Box>
                <Box className="flex aspect-[16/10] w-full items-center justify-center bg-zinc-950">
                  {imageUrl.trim() ? (
                    <img
                      src={imageUrl.trim()}
                      alt="Prévia do veículo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <BrandBadge brand={brand || "Biazini"} size="md" />
                  )}
                </Box>
                <Box className="p-5">
                  <Box className="flex items-center justify-between gap-2">
                    <Text className="text-base font-extrabold text-zinc-950">
                      {(brand || "Marca") + " " + (model || "Modelo")}
                    </Text>
                    <Badge tone={STATUS_BADGE_TONE[status]} appearance="soft">
                      {STATUS_LABELS[status]}
                    </Badge>
                  </Box>
                  <Text className="text-xs text-zinc-500">
                    {version || "Versão"} · {year} · {color}
                  </Text>
                  <Text className="mt-3 text-xl font-extrabold text-zinc-950">
                    {formatPriceBRL(Math.round(priceNumeric))}
                  </Text>
                </Box>
              </Card>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
