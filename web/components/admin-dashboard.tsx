"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Aside,
  Badge,
  Box,
  Button,
  ButtonLink,
  Card,
  CarIcon,
  CheckCircleIcon,
  CurrencyInput,
  DollarSignIcon,
  ExternalLinkIcon,
  Heading,
  Input,
  LayoutGridIcon,
  LogOutIcon,
  PlusIcon,
  SearchIcon,
  Select,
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

type AdminTab = "overview" | "inventory" | "create";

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
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create form state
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

  const inventoryValue = useMemo(
    () =>
      vehicles
        .filter((v) => v.status !== "vendido")
        .reduce((acc, item) => acc + item.price, 0),
    [vehicles]
  );

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      if (statusFilter !== "todos" && vehicle.status !== statusFilter) return false;
      if (!query) return true;
      return `${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.year}`
        .toLowerCase()
        .includes(query);
    });
  }, [vehicles, statusFilter, searchTerm]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const images = imageUrl.trim() ? [imageUrl.trim()] : undefined;
      const response = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
          highlight: highlight || undefined,
          description: description || undefined,
          images,
        }),
      });

      if (!response.ok) {
        const err = (await response.json()) as { error?: string };
        setFeedback(err.error ?? "Erro ao cadastrar veículo. Verifique os campos.");
        return;
      }

      const data = (await response.json()) as { vehicle: Vehicle };
      setVehicles((prev) => [data.vehicle, ...prev]);
      setBrand("");
      setModel("");
      setVersion("");
      setPriceCents("");
      setPriceNumeric(0);
      setHighlight("");
      setDescription("");
      setImageUrl("");
      setFeedback(`${data.vehicle.brand} ${data.vehicle.model} publicado no catálogo!`);
      setActiveTab("inventory");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, status: VehicleStatus) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/vehicles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        const data = (await response.json()) as { vehicle: Vehicle };
        setVehicles((prev) => prev.map((item) => (item.id === id ? data.vehicle : item)));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
      if (response.ok) {
        setVehicles((prev) => prev.filter((item) => item.id !== id));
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

  function renderVehicleRow(vehicle: Vehicle) {
    return (
      <Box
        key={vehicle.id}
        className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 lg:flex-row lg:items-center lg:justify-between"
      >
        <Box className="flex items-center gap-4">
          <Box className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-950">
            {vehicle.images[0] ? (
              <img
                src={vehicle.images[0]}
                alt={`${vehicle.brand} ${vehicle.model}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <BrandBadge brand={vehicle.brand} size="sm" />
            )}
          </Box>

          <Box className="min-w-0">
            <Box className="flex flex-wrap items-center gap-2">
              <Span className="font-bold text-zinc-950">
                {vehicle.brand} {vehicle.model}
              </Span>
              <Badge tone="neutral" appearance="soft">
                {vehicle.year}
              </Badge>
              <Badge
                tone={
                  vehicle.status === "disponivel"
                    ? "success"
                    : vehicle.status === "reservado"
                      ? "warning"
                      : "neutral"
                }
                appearance="soft"
              >
                {vehicle.status}
              </Badge>
            </Box>
            <Text className="mt-0.5 text-xs text-zinc-500">
              {vehicle.version} · {formatKm(vehicle.km)} · {vehicle.transmission} · {vehicle.color}
            </Text>
            <Text className="mt-1 text-sm font-extrabold text-zinc-950">
              {formatPriceBRL(vehicle.price)}
            </Text>
          </Box>
        </Box>

        <Box className="flex flex-wrap items-center gap-2">
          <ButtonLink href={`/estoque/${vehicle.slug}`} variant="tertiary" size="sm">
            Ver anúncio
          </ButtonLink>
          {vehicle.status !== "disponivel" && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={busyId === vehicle.id}
              onClick={() => handleStatusChange(vehicle.id, "disponivel")}
            >
              Disponível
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
            aria-label={`Excluir ${vehicle.brand} ${vehicle.model}`}
            onClick={() => handleDelete(vehicle.id)}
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
      <Aside className="flex flex-col justify-between border-b border-zinc-800 bg-zinc-950 p-5 text-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <Box>
          <Box className="mb-6 flex items-center gap-3">
            <img
              src="/icon.jpeg"
              alt="Biazini Veículos"
              width={40}
              height={40}
              className="h-10 w-10 rounded-lg border border-zinc-800 object-cover"
            />
            <Box>
              <Text className="text-sm font-extrabold text-white">Biazini Admin</Text>
              <Text className="text-[11px] text-zinc-400">Gestão de Estoque</Text>
            </Box>
          </Box>

          <Box className="flex flex-row gap-2 overflow-x-auto lg:flex-col">
            <Button
              type="button"
              size="sm"
              fullWidth
              variant={activeTab === "overview" ? "primary" : "tertiary"}
              startIcon={<LayoutGridIcon className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setActiveTab("overview")}
              className="justify-start whitespace-nowrap"
            >
              Visão geral
            </Button>
            <Button
              type="button"
              size="sm"
              fullWidth
              variant={activeTab === "inventory" ? "primary" : "tertiary"}
              startIcon={<CarIcon className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setActiveTab("inventory")}
              className="justify-start whitespace-nowrap"
            >
              Estoque ({vehicles.length})
            </Button>
            <Button
              type="button"
              size="sm"
              fullWidth
              variant={activeTab === "create" ? "primary" : "tertiary"}
              startIcon={<PlusIcon className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setActiveTab("create")}
              className="justify-start whitespace-nowrap"
            >
              Novo veículo
            </Button>
          </Box>
        </Box>

        <Box className="mt-6 hidden space-y-2 border-t border-zinc-800 pt-4 lg:block">
          <Text className="truncate text-[11px] text-zinc-400">{adminEmail}</Text>
          <ButtonLink
            href="/"
            variant="secondary"
            size="sm"
            fullWidth
            startIcon={<ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />}
          >
            Ver site público
          </ButtonLink>
          <Button
            type="button"
            variant="tertiary"
            size="sm"
            fullWidth
            startIcon={<LogOutIcon className="h-4 w-4" aria-hidden="true" />}
            onClick={handleLogout}
          >
            Sair do painel
          </Button>
          <Button
            type="button"
            variant="link"
            size="sm"
            fullWidth
            onClick={handleRevokeAllSessions}
            className="text-zinc-400 hover:text-red-400"
          >
            Encerrar todas as sessões
          </Button>
        </Box>
      </Aside>

      {/* Main workspace */}
      <Box className="flex-1 p-5 sm:p-8">
        {/* Top bar */}
        <Box className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Box>
            <Heading level={1} className="text-2xl font-extrabold tracking-tight text-zinc-950">
              {activeTab === "overview" && "Visão geral do pátio"}
              {activeTab === "inventory" && "Estoque cadastrado"}
              {activeTab === "create" && "Publicar novo veículo"}
            </Heading>
            <Text className="text-sm text-zinc-500">
              {activeTab === "overview" && "Acompanhe disponibilidade e valor total em estoque."}
              {activeTab === "inventory" &&
                "Busque, filtre por status e atualize veículos em 1 clique."}
              {activeTab === "create" &&
                "Preencha os dados essenciais para publicar imediatamente em /estoque."}
            </Text>
          </Box>

          <Box className="flex gap-2 lg:hidden">
            <ButtonLink href="/" variant="secondary" size="sm">
              Site
            </ButtonLink>
            <Button type="button" variant="tertiary" size="sm" onClick={handleLogout}>
              Sair
            </Button>
          </Box>
        </Box>

        {feedback && (
          <Card variant="outlined" className="mb-6 border-emerald-200 bg-emerald-50 p-4">
            <Text className="flex items-center gap-2 text-sm font-medium text-emerald-800">
              <CheckCircleIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {feedback}
            </Text>
          </Card>
        )}

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <Box className="space-y-6">
            <Box className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card variant="outlined" className="border-zinc-200 bg-white p-5">
                <Text className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Disponíveis
                </Text>
                <Text className="mt-2 text-3xl font-extrabold text-zinc-950">
                  {availableVehicles.length}
                </Text>
              </Card>
              <Card variant="outlined" className="border-zinc-200 bg-white p-5">
                <Text className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Reservados
                </Text>
                <Text className="mt-2 text-3xl font-extrabold text-amber-600">
                  {reservedVehicles.length}
                </Text>
              </Card>
              <Card variant="outlined" className="border-zinc-200 bg-white p-5">
                <Text className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Vendidos
                </Text>
                <Text className="mt-2 text-3xl font-extrabold text-emerald-700">
                  {soldVehicles.length}
                </Text>
              </Card>
              <Card variant="outlined" className="border-zinc-900 bg-zinc-950 p-5 text-white">
                <Text className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                  <DollarSignIcon className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                  Valor em pátio
                </Text>
                <Text className="mt-2 text-2xl font-extrabold text-white">
                  {formatPriceBRL(inventoryValue)}
                </Text>
              </Card>
            </Box>

            <Card variant="outlined" className="border-zinc-200 bg-white p-6">
              <Box className="mb-4 flex items-center justify-between gap-2">
                <Heading level={2} className="text-base font-bold text-zinc-950">
                  Últimos veículos no estoque
                </Heading>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={() => setActiveTab("inventory")}
                >
                  Gerenciar todos
                </Button>
              </Box>
              <Box className="space-y-3">{vehicles.slice(0, 4).map(renderVehicleRow)}</Box>
            </Card>
          </Box>
        )}

        {/* Inventory Tab */}
        {activeTab === "inventory" && (
          <Card variant="outlined" className="border-zinc-200 bg-white p-6">
            <Box className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <Box className="flex flex-wrap gap-2">
                {(["todos", "disponivel", "reservado", "vendido"] as const).map((status) => (
                  <Button
                    key={status}
                    type="button"
                    size="sm"
                    variant={statusFilter === status ? "primary" : "tertiary"}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status === "todos" ? "Todos" : status}
                  </Button>
                ))}
              </Box>

              <Box className="w-full md:w-72">
                <Input
                  label="Buscar no estoque"
                  hideLabel
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar marca, modelo ou ano..."
                  prefix={<SearchIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
                />
              </Box>
            </Box>

            {filteredVehicles.length === 0 ? (
              <Text className="py-8 text-center text-sm text-zinc-500">
                Nenhum veículo encontrado para este filtro.
              </Text>
            ) : (
              <Box className="space-y-3">{filteredVehicles.map(renderVehicleRow)}</Box>
            )}
          </Card>
        )}

        {/* Create Tab */}
        {activeTab === "create" && (
          <Card variant="outlined" className="max-w-4xl border-zinc-200 bg-white p-6">
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              <CurrencyInput
                label="Preço"
                locale="pt-BR"
                currency="BRL"
                required
                value={priceCents}
                onValueChange={(_masked, raw) => setPriceCents(raw)}
                onNumericChange={(val) => setPriceNumeric(Math.max(0, val))}
                placeholder="R$ 0,00"
              />
              <Input
                label="Quilometragem"
                type="number"
                min={0}
                value={km}
                onChange={(e) => setKm(e.target.value)}
              />
              <Input label="Cor" value={color} onChange={(e) => setColor(e.target.value)} />
              <Select
                label="Categoria"
                value={category}
                onValueChange={(value) => setCategory((value ?? "Hatch") as VehicleCategory)}
                options={[
                  { label: "Hatch", value: "Hatch" },
                  { label: "Sedan", value: "Sedan" },
                  { label: "SUV", value: "SUV" },
                  { label: "Utilitário", value: "Utilitário" },
                ]}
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
              <Input
                label="Destaque (opcional)"
                value={highlight}
                onChange={(e) => setHighlight(e.target.value)}
                placeholder="Ex.: Baixa km"
              />
              <Input
                label="URL da foto (opcional)"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/vehicles/foto.jpg ou https://..."
              />
              <Box className="sm:col-span-2 lg:col-span-3">
                <Input
                  label="Descrição curta"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Observações e estado de conservação"
                />
              </Box>
              <Box className="flex gap-2 pt-2 sm:col-span-2 lg:col-span-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  startIcon={<PlusIcon className="h-4 w-4" aria-hidden="true" />}
                >
                  Publicar veículo
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => setActiveTab("inventory")}
                >
                  Cancelar
                </Button>
              </Box>
            </form>
          </Card>
        )}
      </Box>
    </Box>
  );
}
