"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Container,
  Heading,
  Input,
  Region,
  Text,
} from "@opalacorp/ametista";
import {
  ArrowRight,
  Calendar,
  Car,
  CarFront,
  DollarSign,
  Fuel,
  Gauge,
  LayoutGrid,
  MessageCircle,
  Palette,
  RotateCcw,
  Search,
  Settings2,
  Shield,
  Truck,
} from "lucide-react";
import { BrandBadge } from "@/components/brand-badge";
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
  { key: "Todas", label: "Todas", icon: <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" /> },
  { key: "Hatch", label: "Hatch", icon: <Car className="h-3.5 w-3.5" aria-hidden="true" /> },
  { key: "Sedan", label: "Sedan", icon: <CarFront className="h-3.5 w-3.5" aria-hidden="true" /> },
  { key: "SUV", label: "SUV", icon: <Shield className="h-3.5 w-3.5" aria-hidden="true" /> },
  {
    key: "Utilitário",
    label: "Utilitário",
    icon: <Truck className="h-3.5 w-3.5" aria-hidden="true" />,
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
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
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
          </div>

          <div className="w-full md:w-80">
            <Input
              label="Buscar marca ou modelo"
              hideLabel
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar marca, modelo ou ano..."
              prefix={<Search className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
            />
          </div>
        </div>

        {/* Filter panel */}
        <Card variant="outlined" className="mt-6 space-y-4 border-zinc-200 bg-white p-5">
          {/* Row 1: Brands with emblems */}
          {availableBrands.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <Car className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                Marcas
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={brandFilter === "Todas" ? "primary" : "tertiary"}
                  startIcon={<LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setBrandFilter("Todas")}
                >
                  Todas
                </Button>
                {availableBrands.map((brand) => {
                  const isActive = brandFilter === brand;
                  return (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => setBrandFilter(isActive ? "Todas" : brand)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? "border-red-600 bg-red-600 text-white shadow-sm"
                          : "border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-zinc-300 hover:bg-zinc-100"
                      }`}
                    >
                      <BrandBadge brand={brand} size="sm" />
                      <span>{brand}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Row 2: Categories with icons */}
          <div className="border-t border-zinc-100 pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              <LayoutGrid className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
              Categoria
            </p>
            <div className="flex flex-wrap gap-2">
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
            </div>
          </div>

          {/* Row 3: Price range with icons */}
          <div className="border-t border-zinc-100 pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              <DollarSign className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
              Faixa de preço
            </p>
            <div className="flex flex-wrap gap-2">
              {PRICE_FILTERS.map((filter) => (
                <Button
                  key={filter.key}
                  type="button"
                  size="sm"
                  variant={priceFilter === filter.key ? "primary" : "tertiary"}
                  startIcon={<DollarSign className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setPriceFilter(filter.key)}
                >
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Row 4: Year, Transmission, Fuel, Sort */}
          <div className="grid gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="filter-year"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500"
              >
                <Calendar className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                Ano do modelo
              </label>
              <select
                id="filter-year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-red-600 focus:outline-none"
              >
                <option value="Todos">Todos os anos</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-transmission"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500"
              >
                <Settings2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                Câmbio
              </label>
              <select
                id="filter-transmission"
                value={transmissionFilter}
                onChange={(e) =>
                  setTransmissionFilter(e.target.value as "Todos" | VehicleTransmission)
                }
                className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-red-600 focus:outline-none"
              >
                <option value="Todos">Todos os câmbios</option>
                <option value="Manual">Manual</option>
                <option value="Automático">Automático</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-fuel"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500"
              >
                <Fuel className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                Combustível
              </label>
              <select
                id="filter-fuel"
                value={fuelFilter}
                onChange={(e) => setFuelFilter(e.target.value as "Todos" | VehicleFuel)}
                className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-red-600 focus:outline-none"
              >
                <option value="Todos">Todos</option>
                {availableFuels.map((fuel) => (
                  <option key={fuel} value={fuel}>
                    {fuel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-sort"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500"
              >
                <Gauge className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                Ordenar por
              </label>
              <select
                id="filter-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-red-600 focus:outline-none"
              >
                <option value="recent">Mais recentes</option>
                <option value="price-asc">Menor preço</option>
                <option value="price-desc">Maior preço</option>
                <option value="km-asc">Menor quilometragem</option>
                <option value="year-desc">Ano mais novo</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
            <Text className="text-xs font-semibold text-zinc-600">
              {filteredVehicles.length}{" "}
              {filteredVehicles.length === 1 ? "veículo encontrado" : "veículos encontrados"}
            </Text>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="link"
                size="sm"
                startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={clearAllFilters}
              >
                Limpar todos os filtros
              </Button>
            )}
          </div>
        </Card>

        {filteredVehicles.length === 0 ? (
          <Card variant="outlined" className="mt-10 border-zinc-200 bg-white p-8 text-center">
            <Text className="text-sm font-medium text-zinc-700">
              Nenhum veículo encontrado com os filtros selecionados.
            </Text>
            <div className="mt-3">
              <Button
                type="button"
                variant="link"
                size="sm"
                startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={clearAllFilters}
              >
                Limpar filtros
              </Button>
            </div>
          </Card>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_40%,rgba(220,38,38,0.18),transparent_65%)] p-6 text-center">
                        <BrandBadge brand={vehicle.brand} size="md" />
                        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                          {vehicle.brand} · {vehicle.year}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          Fotos reais sob consulta no WhatsApp
                        </span>
                      </div>
                    )}
                  </Card.MediaFrame>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="truncate text-lg font-extrabold tracking-tight text-zinc-950">
                          {vehicleTitle}
                        </h2>
                        <p className="truncate text-sm text-zinc-500">{vehicle.version}</p>
                      </div>
                      <Badge tone="neutral" appearance="soft" className="shrink-0 font-semibold">
                        {vehicle.year}
                      </Badge>
                    </div>

                    <div className="mt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                        Valor à vista ou financiado
                      </p>
                      <p className="text-2xl font-extrabold tracking-tight text-zinc-950">
                        {formatPriceBRL(vehicle.price)}
                      </p>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-y border-zinc-100 py-3.5 text-xs font-medium text-zinc-600">
                      <div className="flex items-center gap-1.5">
                        <Gauge className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                        <span className="truncate">{formatKm(vehicle.km)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Settings2 className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                        <span className="truncate">{vehicle.transmission}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Fuel className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                        <span className="truncate">{vehicle.fuel}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Palette className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                        <span className="truncate">{vehicle.color}</span>
                      </div>
                    </dl>

                    <div className="mt-auto flex flex-col gap-2 pt-4">
                      <ButtonLink
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="primary"
                        size="md"
                        fullWidth
                        className="whitespace-nowrap"
                        startIcon={<MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      >
                        Chamar no WhatsApp
                      </ButtonLink>
                      <ButtonLink
                        href={`/estoque/${vehicle.slug}`}
                        variant="secondary"
                        size="sm"
                        fullWidth
                        className="whitespace-nowrap"
                        endIcon={<ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                      >
                        Ver detalhes do veículo
                      </ButtonLink>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Container>
    </Region>
  );
}
