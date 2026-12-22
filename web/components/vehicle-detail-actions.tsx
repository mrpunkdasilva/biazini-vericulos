"use client";

import {
  ArrowLeftIcon,
  Badge,
  Box,
  ButtonLink,
  Card,
  CheckCircleIcon,
  Container,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  DropletIcon,
  GaugeIcon,
  Heading,
  List,
  ListItem,
  MapPinIcon,
  PaletteIcon,
  Region,
  SettingsIcon,
  Span,
  Text,
  WhatsAppIcon,
} from "@opalacorp/ametista";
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
        <Box className="mb-6">
          <ButtonLink
            href="/estoque"
            variant="tertiary"
            size="sm"
            startIcon={<ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />}
          >
            Voltar para o estoque
          </ButtonLink>
        </Box>

        <Box className="grid gap-8 lg:grid-cols-12">
          <Box className="lg:col-span-7">
            <Card variant="outlined" className="overflow-hidden border-zinc-200">
              <Box className="flex h-72 items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black sm:h-96">
                {vehicle.images[0] ? (
                  <img
                    src={vehicle.images[0]}
                    alt={`${title} ${vehicle.year}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Box className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_40%,rgba(220,38,38,0.2),transparent_65%)] p-8 text-center">
                    <BrandBadge brand={vehicle.brand} size="lg" />
                    <Text className="text-xs font-semibold uppercase tracking-widest text-zinc-300">
                      {vehicle.brand} {vehicle.model} · {vehicle.year}
                    </Text>
                    <Text className="text-xs text-zinc-500">
                      Fotos reais disponíveis diretamente pelo WhatsApp da loja
                    </Text>
                  </Box>
                )}
              </Box>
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
                <List className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {vehicle.features.map((feat) => (
                    <ListItem key={feat} className="flex items-center gap-2 text-sm text-zinc-700">
                      <CheckCircleIcon
                        className="h-4 w-4 shrink-0 text-red-600"
                        aria-hidden="true"
                      />
                      <Span>{feat}</Span>
                    </ListItem>
                  ))}
                </List>
              </Card>
            )}
          </Box>

          <Box className="lg:col-span-5">
            <Card variant="elevated" className="border-zinc-200 bg-white p-6">
              <Box className="flex flex-wrap items-center gap-2">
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
              </Box>

              <Heading level={1} className="mt-4 text-3xl font-extrabold text-zinc-950">
                {title}
              </Heading>
              <Text className="text-base text-zinc-600">{vehicle.version}</Text>

              <Text className="mt-5 text-3xl font-extrabold text-zinc-950">
                {formatPriceBRL(vehicle.price)}
              </Text>

              <DescriptionList className="mt-6 grid grid-cols-2 gap-4 border-y border-zinc-100 py-5 text-sm">
                <Box className="flex items-center gap-2 text-zinc-700">
                  <DescriptionTerm className="sr-only">Quilometragem</DescriptionTerm>
                  <GaugeIcon className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <DescriptionDetails>{formatKm(vehicle.km)}</DescriptionDetails>
                </Box>
                <Box className="flex items-center gap-2 text-zinc-700">
                  <DescriptionTerm className="sr-only">Câmbio</DescriptionTerm>
                  <SettingsIcon className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <DescriptionDetails>{vehicle.transmission}</DescriptionDetails>
                </Box>
                <Box className="flex items-center gap-2 text-zinc-700">
                  <DescriptionTerm className="sr-only">Combustível</DescriptionTerm>
                  <DropletIcon className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <DescriptionDetails>{vehicle.fuel}</DescriptionDetails>
                </Box>
                <Box className="flex items-center gap-2 text-zinc-700">
                  <DescriptionTerm className="sr-only">Cor</DescriptionTerm>
                  <PaletteIcon className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <DescriptionDetails>{vehicle.color}</DescriptionDetails>
                </Box>
              </DescriptionList>

              <Box className="mt-6 space-y-3">
                {isUnavailable ? (
                  <Card
                    variant="filled"
                    className="bg-zinc-100 p-4 text-center text-sm text-zinc-700"
                  >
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
                    className="justify-center whitespace-nowrap text-center"
                    startIcon={<WhatsAppIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  >
                    Chamar no WhatsApp
                  </ButtonLink>
                )}

                <ButtonLink
                  href={`/estoque/${vehicle.slug}/financiamento`}
                  variant="secondary"
                  size="md"
                  fullWidth
                  className="justify-center whitespace-nowrap text-center"
                >
                  Simular financiamento
                </ButtonLink>
              </Box>

              <Box className="mt-6 flex items-start gap-2.5 rounded-xl bg-zinc-50 p-4 text-xs text-zinc-600">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <Span>
                  Disponível para visitação na Rua Doutor Hamilton Prado, 801 — Centro / Vila
                  Irma, Franco da Rocha - SP.
                </Span>
              </Box>
            </Card>
          </Box>
        </Box>
      </Container>
    </Region>
  );
}
