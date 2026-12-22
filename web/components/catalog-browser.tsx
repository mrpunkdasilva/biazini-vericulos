"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRightIcon,
  Badge,
  Box,
  Button,
  ButtonLink,
  Card,
  CarIcon,
  CheckIcon,
  ColumnsIcon,
  Container,
  CopyIcon,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  DollarSignIcon,
  DropletIcon,
  GaugeIcon,
  Heading,
  Input,
  LayoutGridIcon,
  Link,
  PaletteIcon,
  Region,
  RotateCcwIcon,
  SearchIcon,
  Select,
  SettingsIcon,
  ShieldIcon,
  Span,
  Text,
  TruckIcon,
  WhatsAppIcon,
  useToast,
} from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";
import { VehicleCompareDrawer } from "@/components/vehicle-compare-drawer";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type {
  PriceRangeKey,
  Vehicle,
  VehicleCategory,
  VehicleFuel,
  VehicleTransmission,
} from "@/lib/types";
import { buildVehicleInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

type SortOption = "recent" | "price-asc" | "price-desc" | "km-asc" | "year-desc";

const PRICE_FILTERS: Array<{ key: PriceRangeKey; label: string }> = [
  { key: "all", label: "Todas as faixas" },
  { key: "up-to-55k", label: "Até R$ 55 mil" },
  { key: "55k-to-80k", label: "R$ 55 mil a R$ 80 mil" },
  { key: "above-80k", label: "Acima de R$ 80 mil" },
];

const CATEGORY_FILTERS: Array<{
  key: "Todas" | VehicleCategory;
  label: string;
  icon: React.ReactNode;
}> = [
  { key: "Todas", label: "Todas", icon: <LayoutGridIcon className="h-3.5 w-3.5" aria-hidden="true" /> },
  { key: "Hatch", label: "Hatch", icon: <CarIcon className="h-3.5 w-3.5" aria-hidden="true" /> },
  { key: "Sedan", label: "Sedan", icon: <CarIcon className="h-3.5 w-3.5" aria-hidden="true" /> },
  { key: "SUV", label: "SUV", icon: <ShieldIcon className="h-3.5 w-3.5" aria-hidden="true" /> },
  {
    key: "Utilitário",
    label: "Utilitário",
    icon: <TruckIcon className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

function extractModelYear(year: string): string {
  const parts = year.split("/");
  return (parts[parts.length - 1] ?? year).trim();
}

function matchesPriceFilter(vehicle: Vehicle, filter: PriceRangeKey): boolean {
  if (filter === "up-to-55k") return vehicle.price <= 55000;
  if (filter === "55k-to-80k") return vehicle.price > 55000 && vehicle.price <= 80000;
  if (filter === "above-80k") return vehicle.price > 80000;
  return true;
}

export function CatalogBrowser({ vehicles }: { vehicles: Vehicle[] }) {
  const { toast } = useToast();
  const [priceFilter, setPriceFilter] = useState<PriceRangeKey>("all");
  const [categoryFilter, setCategoryFilter] = useState<"Todas" | VehicleCategory>("Todas");
  const [brandFilter, setBrandFilter] = useState<string>("Todas");
  const [yearFilter, setYearFilter] = useState<string>("Todos");
  const [transmissionFilter, setTransmissionFilter] = useState<"Todos" | VehicleTransmission>(
    "Todos"
  );
  const [fuelFilter, setFuelFilter] = useState<"Todos" | VehicleFuel>("Todos");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [searchTerm, setSearchTerm] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Hydrate filters from shareable query parameters on initial client load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const faixa = params.get("faixa");
    const categoria = params.get("categoria");
    const marca = params.get("marca");
    const ano = params.get("ano");
    const cambio = params.get("cambio");
    const combustivel = params.get("combustivel");
    const ordem = params.get("ordem");
    const q = params.get("q");

    if (
      faixa === "up-to-55k" ||
      faixa === "55k-to-80k" ||
      faixa === "above-80k"
    ) {
      setPriceFilter(faixa);
    }
    if (
      categoria === "Hatch" ||
      categoria === "Sedan" ||
      categoria === "SUV" ||
      categoria === "Utilitário"
    ) {
      setCategoryFilter(categoria);
    }
    if (marca) setBrandFilter(marca);
    if (ano) setYearFilter(ano);
    if (cambio === "Manual" || cambio === "Automático") {
      setTransmissionFilter(cambio);
    }
    if (
      combustivel === "Flex" ||
      combustivel === "Diesel" ||
      combustivel === "Gasolina" ||
      combustivel === "Elétrico"
    ) {
      setFuelFilter(combustivel);
    }
    if (
      ordem === "price-asc" ||
      ordem === "price-desc" ||
      ordem === "km-asc" ||
      ordem === "year-desc"
    ) {
      setSortBy(ordem);
    }
    if (q) setSearchTerm(q);
  }, []);

  // Keep current URL synchronized for easy copying/bookmarking (US-06)
  useEffect(() => {
    const params = new URLSearchParams();
    if (priceFilter !== "all") params.set("faixa", priceFilter);
    if (categoryFilter !== "Todas") params.set("categoria", categoryFilter);
    if (brandFilter !== "Todas") params.set("marca", brandFilter);
    if (yearFilter !== "Todos") params.set("ano", yearFilter);
    if (transmissionFilter !== "Todos") params.set("cambio", transmissionFilter);
    if (fuelFilter !== "Todos") params.set("combustivel", fuelFilter);
    if (sortBy !== "recent") params.set("ordem", sortBy);
    if (searchTerm.trim()) params.set("q", searchTerm.trim());

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [
    priceFilter,
    categoryFilter,
    brandFilter,
    yearFilter,
    transmissionFilter,
    fuelFilter,
    sortBy,
    searchTerm,
  ]);

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        toast({
          message: "Você pode comparar até 3 veículos por vez.",
        });
        return prev;
      }
      return [...prev, id];
    });
  }

  async function handleCopyFilteredLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ message: "Link desta busca copiado para compartilhar." });
    } catch {
      toast({
        message: "Não foi possível copiar automaticamente. Copie o endereço do navegador.",
        tone: "danger",
      });
    }
  }

  const comparedVehicles = useMemo(
    () =>
      compareIds
        .map((id) => vehicles.find((v) => v.id === id))
        .filter((v): v is Vehicle => Boolean(v)),
    [compareIds, vehicles]
  );

  const availableBrands = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.brand))).sort((a, b) => a.localeCompare(b)),
    [vehicles]
  );

  const availableYears = useMemo(
    () =>
      Array.from(new Set(vehicles.map((v) => extractModelYear(v.year)))).sort((a, b) =>
        b.localeCompare(a)
      ),
    [vehicles]
  );

  const availableFuels = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.fuel))),
    [vehicles]
  );

  const hasActiveFilters =
    priceFilter !== "all" ||
    categoryFilter !== "Todas" ||
    brandFilter !== "Todas" ||
    yearFilter !== "Todos" ||
    transmissionFilter !== "Todos" ||
    fuelFilter !== "Todos" ||
    searchTerm.trim() !== "";

  function clearAllFilters() {
    setPriceFilter("all");
    setCategoryFilter("Todas");
    setBrandFilter("Todas");
    setYearFilter("Todos");
    setTransmissionFilter("Todos");
    setFuelFilter("Todos");
    setSortBy("recent");
    setSearchTerm("");
  }

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const list = vehicles.filter((vehicle) => {
      if (categoryFilter !== "Todas" && vehicle.category !== categoryFilter) return false;
      if (brandFilter !== "Todas" && vehicle.brand !== brandFilter) return false;
      if (yearFilter !== "Todos" && extractModelYear(vehicle.year) !== yearFilter) return false;
      if (transmissionFilter !== "Todos" && vehicle.transmission !== transmissionFilter)
        return false;
      if (fuelFilter !== "Todos" && vehicle.fuel !== fuelFilter) return false;
      if (!matchesPriceFilter(vehicle, priceFilter)) return false;
      if (!query) return true;
      const fullLabel =
        `${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.year} ${vehicle.category}`.toLowerCase();
      return fullLabel.includes(query);
    });

    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "km-asc") return [...list].sort((a, b) => a.km - b.km);
    if (sortBy === "year-desc") {
      return [...list].sort((a, b) =>
        extractModelYear(b.year).localeCompare(extractModelYear(a.year))
      );
    }
    return list;
  }, [
    vehicles,
    categoryFilter,
    brandFilter,
    yearFilter,
    transmissionFilter,
    fuelFilter,
    priceFilter,
    sortBy,
    searchTerm,
  ]);

  return (
    <Region aria-labelledby="estoque-heading" className="bg-zinc-50 py-12">
      <Container>
        <Box className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <Box>
            <Badge tone="danger" appearance="soft">
              Estoque atualizado
            </Badge>
            <Heading
              id="estoque-heading"
              level={1}
              className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-950"
            >
              Seminovos disponíveis na Biazini Veículos
            </Heading>
            <Text className="mt-1 text-sm text-zinc-600 sm:text-base">
              Filtre por marca, categoria, ano, câmbio ou preço e fale direto no WhatsApp.
            </Text>
          </Box>

          <Box className="w-full md:w-80">
            <Input
              label="Buscar marca ou modelo"
              hideLabel
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar marca, modelo ou ano..."
              prefix={<SearchIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
            />
          </Box>
        </Box>

        {/* Filter panel */}
        <Card variant="outlined" className="mt-6 space-y-4 border-zinc-200 bg-white p-5">
          {/* Brands */}
          {availableBrands.length > 0 && (
            <Box>
              <Text className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <CarIcon className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                Marcas
              </Text>
              <Box className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={brandFilter === "Todas" ? "primary" : "tertiary"}
                  startIcon={<LayoutGridIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setBrandFilter("Todas")}
                >
                  Todas
                </Button>
                {availableBrands.map((brand) => {
                  const isActive = brandFilter === brand;
                  return (
                    <Button
                      key={brand}
                      type="button"
                      size="sm"
                      variant={isActive ? "primary" : "tertiary"}
                      startIcon={<BrandBadge brand={brand} size="sm" />}
                      onClick={() => setBrandFilter(isActive ? "Todas" : brand)}
                    >
                      {brand}
                    </Button>
                  );
                })}
              </Box>
            </Box>
          )}

          {/* Categories */}
          <Box className="border-t border-zinc-100 pt-4">
            <Text className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              <LayoutGridIcon className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
              Categoria
            </Text>
            <Box className="flex flex-wrap gap-2">
              {CATEGORY_FILTERS.map((cat) => (
                <Button
                  key={cat.key}
                  type="button"
                  size="sm"
                  variant={categoryFilter === cat.key ? "primary" : "secondary"}
                  startIcon={cat.icon}
                  onClick={() => setCategoryFilter(cat.key)}
                >
                  {cat.label}
                </Button>
              ))}
            </Box>
          </Box>

          {/* Price range */}
          <Box className="border-t border-zinc-100 pt-4">
            <Text className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              <DollarSignIcon className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
              Faixa de preço
            </Text>
            <Box className="flex flex-wrap gap-2">
              {PRICE_FILTERS.map((filter) => (
                <Button
                  key={filter.key}
                  type="button"
                  size="sm"
                  variant={priceFilter === filter.key ? "primary" : "tertiary"}
                  startIcon={<DollarSignIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setPriceFilter(filter.key)}
                >
                  {filter.label}
                </Button>
              ))}
            </Box>
          </Box>

          {/* Year, Transmission, Fuel, Sort using Ametista Select */}
          <Box className="grid gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              label="Ano do modelo"
              value={yearFilter}
              onValueChange={(value) => setYearFilter(value ?? "Todos")}
              options={[
                { label: "Todos os anos", value: "Todos" },
                ...availableYears.map((yr) => ({ label: yr, value: yr })),
              ]}
            />
            <Select
              label="Câmbio"
              value={transmissionFilter}
              onValueChange={(value) =>
                setTransmissionFilter((value ?? "Todos") as "Todos" | VehicleTransmission)
              }
              options={[
                { label: "Todos os câmbios", value: "Todos" },
                { label: "Manual", value: "Manual" },
                { label: "Automático", value: "Automático" },
              ]}
            />
            <Select
              label="Combustível"
              value={fuelFilter}
              onValueChange={(value) => setFuelFilter((value ?? "Todos") as "Todos" | VehicleFuel)}
              options={[
                { label: "Todos", value: "Todos" },
                ...availableFuels.map((fuel) => ({ label: fuel, value: fuel })),
              ]}
            />
            <Select
              label="Ordenar por"
              value={sortBy}
              onValueChange={(value) => setSortBy((value ?? "recent") as SortOption)}
              options={[
                { label: "Mais recentes", value: "recent" },
                { label: "Menor preço", value: "price-asc" },
                { label: "Maior preço", value: "price-desc" },
                { label: "Menor quilometragem", value: "km-asc" },
                { label: "Ano mais novo", value: "year-desc" },
              ]}
            />
          </Box>

          <Box className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
            <Text className="text-xs font-semibold text-zinc-600">
              {filteredVehicles.length}{" "}
              {filteredVehicles.length === 1 ? "veículo encontrado" : "veículos encontrados"}
            </Text>
            <Box className="flex flex-wrap items-center gap-3">
              {comparedVehicles.length > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  startIcon={<ColumnsIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setCompareOpen(true)}
                >
                  Comparar ({comparedVehicles.length}/3)
                </Button>
              )}
              <Button
                type="button"
                variant="tertiary"
                size="sm"
                startIcon={<CopyIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleCopyFilteredLink}
              >
                Copiar link da busca
              </Button>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  startIcon={<RotateCcwIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={clearAllFilters}
                >
                  Limpar todos os filtros
                </Button>
              )}
            </Box>
          </Box>
        </Card>

        {filteredVehicles.length === 0 ? (
          <Card variant="outlined" className="mt-10 border-zinc-200 bg-white p-8 text-center">
            <Text className="text-sm font-medium text-zinc-700">
              Nenhum veículo encontrado com os filtros selecionados.
            </Text>
            <Box className="mt-3">
              <Button
                type="button"
                variant="link"
                size="sm"
                startIcon={<RotateCcwIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={clearAllFilters}
              >
                Limpar filtros
              </Button>
            </Box>
          </Card>
        ) : (
          <Box className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVehicles.map((vehicle) => {
              const vehicleTitle = `${vehicle.brand} ${vehicle.model}`;
              const whatsappHref = buildWhatsAppUrl(
                buildVehicleInquiryMessage({
                  brand: vehicle.brand,
                  model: vehicle.model,
                  year: vehicle.year,
                  price: vehicle.price,
                  slug: vehicle.slug,
                })
              );

              return (
                <Card
                  key={vehicle.id}
                  as="article"
                  variant="elevated"
                  className="group flex h-full flex-col overflow-hidden border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg"
                >
                  <Link
                    href={`/estoque/${vehicle.slug}`}
                    variant="inherit"
                    underline="none"
                    className="block"
                  >
                    <Card.MediaFrame
                      className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-950 to-black"
                      topLeft={
                        <Badge tone="neutral" appearance="solid" className="shadow-sm">
                          {vehicle.category}
                        </Badge>
                      }
                      topRight={
                        vehicle.status === "reservado" ? (
                          <Badge tone="warning" appearance="solid" className="shadow-sm">
                            Reservado
                          </Badge>
                        ) : vehicle.highlight ? (
                          <Badge tone="danger" appearance="solid" className="shadow-sm">
                            {vehicle.highlight}
                          </Badge>
                        ) : undefined
                      }
                    >
                      {vehicle.images[0] ? (
                        <img
                          src={vehicle.images[0]}
                          alt={`${vehicleTitle} ${vehicle.year}`}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <Box className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_40%,rgba(220,38,38,0.18),transparent_65%)] p-6 text-center">
                          <BrandBadge brand={vehicle.brand} size="md" />
                          <Span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                            {vehicle.brand} · {vehicle.year}
                          </Span>
                          <Span className="text-[11px] text-zinc-500">
                            Fotos reais sob consulta no WhatsApp
                          </Span>
                        </Box>
                      )}
                    </Card.MediaFrame>
                  </Link>

                  <Box className="flex flex-1 flex-col p-5">
                    <Box className="flex items-start justify-between gap-3">
                      <Box className="min-w-0">
                        <Link
                          href={`/estoque/${vehicle.slug}`}
                          variant="inherit"
                          underline="hover"
                          className="block"
                        >
                          <Heading
                            level={2}
                            className="truncate text-lg font-extrabold tracking-tight text-zinc-950"
                          >
                            {vehicleTitle}
                          </Heading>
                        </Link>
                        <Text className="truncate text-sm text-zinc-500">{vehicle.version}</Text>
                      </Box>
                      <Badge tone="neutral" appearance="soft" className="shrink-0 font-semibold">
                        {vehicle.year}
                      </Badge>
                    </Box>

                    <Box className="mt-4">
                      <Text className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                        Valor à vista ou financiado
                      </Text>
                      <Text className="text-2xl font-extrabold tracking-tight text-zinc-950">
                        {formatPriceBRL(vehicle.price)}
                      </Text>
                    </Box>

                    <DescriptionList className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-y border-zinc-100 py-3.5 text-xs font-medium text-zinc-600">
                      <Box className="flex items-center gap-1.5">
                        <DescriptionTerm className="sr-only">Quilometragem</DescriptionTerm>
                        <GaugeIcon className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                        <DescriptionDetails className="truncate">
                          {formatKm(vehicle.km)}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex items-center gap-1.5">
                        <DescriptionTerm className="sr-only">Câmbio</DescriptionTerm>
                        <SettingsIcon
                          className="h-3.5 w-3.5 shrink-0 text-red-600"
                          aria-hidden="true"
                        />
                        <DescriptionDetails className="truncate">
                          {vehicle.transmission}
                        </DescriptionDetails>
                      </Box>
                      <Box className="flex items-center gap-1.5">
                        <DescriptionTerm className="sr-only">Combustível</DescriptionTerm>
                        <DropletIcon className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                        <DescriptionDetails className="truncate">{vehicle.fuel}</DescriptionDetails>
                      </Box>
                      <Box className="flex items-center gap-1.5">
                        <DescriptionTerm className="sr-only">Cor</DescriptionTerm>
                        <PaletteIcon
                          className="h-3.5 w-3.5 shrink-0 text-red-600"
                          aria-hidden="true"
                        />
                        <DescriptionDetails className="truncate">{vehicle.color}</DescriptionDetails>
                      </Box>
                    </DescriptionList>

                    <Box className="mt-auto flex flex-col gap-2 pt-4">
                      <ButtonLink
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="primary"
                        size="md"
                        fullWidth
                        className="whitespace-nowrap"
                        startIcon={<WhatsAppIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      >
                        Chamar no WhatsApp
                      </ButtonLink>
                      <ButtonLink
                        href={`/estoque/${vehicle.slug}`}
                        variant="secondary"
                        size="sm"
                        fullWidth
                        className="whitespace-nowrap"
                        endIcon={<ArrowRightIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                      >
                        Ver detalhes do veículo
                      </ButtonLink>
                      <Button
                        type="button"
                        variant={compareIds.includes(vehicle.id) ? "primary" : "tertiary"}
                        size="sm"
                        fullWidth
                        className="whitespace-nowrap"
                        startIcon={
                          compareIds.includes(vehicle.id) ? (
                            <CheckIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <ColumnsIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )
                        }
                        onClick={() => toggleCompare(vehicle.id)}
                      >
                        {compareIds.includes(vehicle.id)
                          ? "Selecionado p/ comparar"
                          : "Comparar"}
                      </Button>
                    </Box>
                  </Box>
                </Card>
              );
            })}
          </Box>
        )}
      </Container>

      <VehicleCompareDrawer
        open={compareOpen}
        onOpenChange={setCompareOpen}
        vehicles={comparedVehicles}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onClear={() => {
          setCompareIds([]);
          setCompareOpen(false);
        }}
      />
    </Region>
  );
}
