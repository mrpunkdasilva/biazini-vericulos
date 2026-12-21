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
import { Car, Fuel, Gauge, MessageCircle, Settings2 } from "lucide-react";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type { PriceRangeKey, Vehicle, VehicleCategory } from "@/lib/types";
import { buildVehicleInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const PRICE_FILTERS: Array<{ key: PriceRangeKey; label: string }> = [
  { key: "all", label: "Todas as faixas" },
  { key: "up-to-55k", label: "Até R$ 55 mil" },
  { key: "55k-to-80k", label: "R$ 55 mil a R$ 80 mil" },
  { key: "above-80k", label: "Acima de R$ 80 mil" },
];

const CATEGORY_FILTERS: Array<"Todas" | VehicleCategory> = [
  "Todas",
  "Hatch",
  "Sedan",
  "SUV",
  "Utilitário",
];

function matchesPriceFilter(vehicle: Vehicle, filter: PriceRangeKey): boolean {
  if (filter === "up-to-55k") return vehicle.price <= 55000;
  if (filter === "55k-to-80k") return vehicle.price > 55000 && vehicle.price <= 80000;
  if (filter === "above-80k") return vehicle.price > 80000;
  return true;
}

export function CatalogBrowser({ vehicles }: { vehicles: Vehicle[] }) {
  const [priceFilter, setPriceFilter] = useState<PriceRangeKey>("all");
  const [categoryFilter, setCategoryFilter] = useState<"Todas" | VehicleCategory>("Todas");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      if (categoryFilter !== "Todas" && vehicle.category !== categoryFilter) return false;
      if (!matchesPriceFilter(vehicle, priceFilter)) return false;
      if (!query) return true;
      const fullLabel =
        `${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.year} ${vehicle.category}`.toLowerCase();
      return fullLabel.includes(query);
    });
  }, [vehicles, categoryFilter, priceFilter, searchTerm]);

  return (
    <Region aria-labelledby="estoque-heading" className="bg-white py-12">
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
              Filtre por categoria ou faixa de preço e fale direto no WhatsApp com o veículo já
              identificado.
            </Text>
          </div>

          <div className="w-full md:w-72">
            <Input
              label="Buscar marca ou modelo"
              hideLabel
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar marca, modelo ou ano..."
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((cat) => (
              <Button
                key={cat}
                type="button"
                size="sm"
                variant={categoryFilter === cat ? "primary" : "secondary"}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {PRICE_FILTERS.map((filter) => (
              <Button
                key={filter.key}
                type="button"
                size="sm"
                variant={priceFilter === filter.key ? "primary" : "tertiary"}
                onClick={() => setPriceFilter(filter.key)}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {filteredVehicles.length === 0 ? (
          <Card variant="outlined" className="mt-10 border-zinc-200 p-8 text-center">
            <Text className="text-sm font-medium text-zinc-700">
              Nenhum veículo encontrado com os filtros selecionados.
            </Text>
            <div className="mt-3">
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={() => {
                  setCategoryFilter("Todas");
                  setPriceFilter("all");
                  setSearchTerm("");
                }}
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
                  className="flex flex-col justify-between overflow-hidden border-zinc-200"
                >
                  <div>
                    <Card.MediaFrame
                      className="flex h-44 items-center justify-center bg-zinc-950 p-6 text-white"
                      topLeft={
                        <Badge tone="neutral" appearance="solid">
                          {vehicle.category}
                        </Badge>
                      }
                      topRight={
                        vehicle.status === "reservado" ? (
                          <Badge tone="warning" appearance="solid">
                            Reservado
                          </Badge>
                        ) : vehicle.highlight ? (
                          <Badge tone="danger" appearance="solid">
                            {vehicle.highlight}
                          </Badge>
                        ) : undefined
                      }
                    >
                      {vehicle.images[0] ? (
                        <img
                          src={vehicle.images[0]}
                          alt={`${vehicleTitle} ${vehicle.year}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Car className="h-16 w-16 text-red-500/90" aria-hidden="true" />
                      )}
                    </Card.MediaFrame>

                    <Card.Header>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Card.Title as="h2">{vehicleTitle}</Card.Title>
                          <Card.Description>{vehicle.version}</Card.Description>
                        </div>
                        <Badge tone="neutral" appearance="soft">
                          {vehicle.year}
                        </Badge>
                      </div>
                    </Card.Header>

                    <Card.Content>
                      <p className="text-2xl font-extrabold text-zinc-950">
                        {formatPriceBRL(vehicle.price)}
                      </p>

                      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-600">
                        <div className="flex items-center gap-1.5">
                          <Gauge className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                          <span>{formatKm(vehicle.km)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Settings2 className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                          <span>{vehicle.transmission}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Fuel className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                          <span>{vehicle.fuel}</span>
                        </div>
                      </dl>
                    </Card.Content>
                  </div>

                  <Card.Footer className="flex flex-col gap-2">
                    <ButtonLink
                      href={`/estoque/${vehicle.slug}`}
                      variant="secondary"
                      size="sm"
                      fullWidth
                    >
                      Ver detalhes do veículo
                    </ButtonLink>
                    <ButtonLink
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="primary"
                      size="md"
                      fullWidth
                      startIcon={<MessageCircle className="h-4 w-4" aria-hidden="true" />}
                    >
                      Chamar no WhatsApp
                    </ButtonLink>
                  </Card.Footer>
                </Card>
              );
            })}
          </div>
        )}
      </Container>
    </Region>
  );
}
