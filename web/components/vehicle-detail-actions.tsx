"use client";

import {
  Badge,
  ButtonLink,
  Card,
  Container,
  Heading,
  Region,
  Text,
} from "@opalacorp/ametista";
import {
  ArrowLeft,
  CheckCircle2,
  Fuel,
  Gauge,
  MapPin,
  MessageCircle,
  Palette,
  Settings2,
} from "lucide-react";
import { BrandBadge } from "@/components/brand-badge";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type { Vehicle } from "@/lib/types";
import { buildVehicleInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function VehicleDetailView({ vehicle }: { vehicle: Vehicle }) {
  const title = `${vehicle.brand} ${vehicle.model}`;
  const whatsappUrl = buildWhatsAppUrl(
    buildVehicleInquiryMessage({
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      price: vehicle.price,
      slug: vehicle.slug,
    })
  );

  const isUnavailable = vehicle.status === "vendido";

  return (
    <Region className="bg-white py-10">
      <Container>
        <div className="mb-6">
          <ButtonLink
            href="/estoque"
            variant="tertiary"
            size="sm"
            startIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            Voltar para o estoque
          </ButtonLink>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Card variant="outlined" className="overflow-hidden border-zinc-200">
              <div className="flex h-72 items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black sm:h-96">
                {vehicle.images[0] ? (
                  <img
                    src={vehicle.images[0]}
                    alt={`${title} ${vehicle.year}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_40%,rgba(220,38,38,0.2),transparent_65%)] p-8 text-center">
                    <BrandBadge brand={vehicle.brand} size="lg" />
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-300">
                      {vehicle.brand} {vehicle.model} · {vehicle.year}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Fotos reais disponíveis diretamente pelo WhatsApp da loja
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {vehicle.description && (
              <Card variant="filled" className="mt-6 bg-zinc-50 p-6">
                <Heading level={2} className="text-lg font-bold text-zinc-950">
                  Sobre este veículo
                </Heading>
                <Text className="mt-2 text-sm leading-relaxed text-zinc-700">
                  {vehicle.description}
                </Text>
              </Card>
            )}

            {vehicle.features.length > 0 && (
              <Card variant="outlined" className="mt-6 border-zinc-200 p-6">
                <Heading level={2} className="text-lg font-bold text-zinc-950">
                  Itens e opcionais
                </Heading>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {vehicle.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2 text-sm text-zinc-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>

          <div className="lg:col-span-5">
            <Card variant="elevated" className="border-zinc-200 bg-white p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral" appearance="soft">
                  {vehicle.category}
                </Badge>
                <Badge tone="neutral" appearance="soft">
                  {vehicle.year}
                </Badge>
                {vehicle.status === "vendido" && (
                  <Badge tone="danger" appearance="solid">
                    Vendido
                  </Badge>
                )}
                {vehicle.status === "reservado" && (
                  <Badge tone="warning" appearance="solid">
                    Reservado
                  </Badge>
                )}
                {vehicle.status === "disponivel" && vehicle.highlight && (
                  <Badge tone="danger" appearance="soft">
                    {vehicle.highlight}
                  </Badge>
                )}
              </div>

              <Heading level={1} className="mt-4 text-3xl font-extrabold text-zinc-950">
                {title}
              </Heading>
              <Text className="text-base text-zinc-600">{vehicle.version}</Text>

              <p className="mt-5 text-3xl font-extrabold text-zinc-950">
                {formatPriceBRL(vehicle.price)}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-zinc-100 py-5 text-sm">
                <div className="flex items-center gap-2 text-zinc-700">
                  <Gauge className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>{formatKm(vehicle.km)}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-700">
                  <Settings2 className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>{vehicle.transmission}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-700">
                  <Fuel className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>{vehicle.fuel}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-700">
                  <Palette className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>{vehicle.color}</span>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                {isUnavailable ? (
                  <Card variant="filled" className="bg-zinc-100 p-4 text-center text-sm text-zinc-700">
                    Este veículo já foi vendido. Confira outras opções disponíveis no estoque ou
                    chame nossa equipe no WhatsApp.
                  </Card>
                ) : (
                  <ButtonLink
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="lg"
                    fullWidth
                    startIcon={<MessageCircle className="h-4 w-4" aria-hidden="true" />}
                  >
                    Tenho interesse no WhatsApp
                  </ButtonLink>
                )}

                <ButtonLink
                  href={`/estoque/${vehicle.slug}/financiamento`}
                  variant="secondary"
                  size="md"
                  fullWidth
                >
                  Simular financiamento ou troca
                </ButtonLink>
              </div>

              <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-zinc-50 p-4 text-xs text-zinc-600">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>
                  Disponível para visitação na Rua Doutor Hamilton Prado, 801 — Centro / Vila
                  Irma, Franco da Rocha - SP.
                </span>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </Region>
  );
}
