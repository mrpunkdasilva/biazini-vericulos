"use client";

import {
  Badge,
  Box,
  Button,
  ButtonLink,
  Card,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Drawer,
  ExternalLinkIcon,
  Heading,
  Img,
  Text,
  TrashIcon,
} from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";
import { calculateFinancingEstimate } from "@/lib/financing";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type { Vehicle } from "@/lib/types";

/**
 * Side-by-side comparison drawer for up to 3 vehicles, usable in both
 * the public catalog (/estoque) and the seller workspace (/vendedor).
 */
export function VehicleCompareDrawer({
  open,
  onOpenChange,
  vehicles,
  onRemove,
  onClear,
  onSelectVehicle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicles: Vehicle[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onSelectVehicle?: (vehicle: Vehicle) => void;
}) {
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      side="right"
      title={`Comparador de veículos (${vehicles.length}/3)`}
      description="Compare preço, parcela estimada (48x · 20% entrada), quilometragem e opcionais lado a lado."
      className="max-w-[780px]!"
      footer={
        vehicles.length > 0 ? (
          <Box className="flex w-full items-center justify-between gap-2">
            <Button type="button" variant="tertiary" size="sm" onClick={onClear}>
              Limpar comparação
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => onOpenChange(false)}>
              Fechar
            </Button>
          </Box>
        ) : null
      }
    >
      {vehicles.length === 0 ? (
        <Text className="text-sm text-zinc-600">
          Selecione até 3 veículos no catálogo para comparar as especificações lado a lado.
        </Text>
      ) : (
        <Box className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => {
            const estimate = calculateFinancingEstimate({
              vehiclePrice: vehicle.price,
              downPayment: Math.round(vehicle.price * 0.2),
              months: 48,
            });
            return (
              <Card
                key={vehicle.id}
                variant="outlined"
                className="flex flex-col justify-between gap-4 border-zinc-200 bg-white p-4"
              >
                <Box className="space-y-3">
                  <Box className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950">
                    {vehicle.images[0] ? (
                      <Img
                        src={vehicle.images[0]}
                        alt={`${vehicle.brand} ${vehicle.model}`}
                        fit="cover"
                        className="h-full w-full"
                      />
                    ) : (
                      <Box className="flex h-full w-full items-center justify-center">
                        <BrandBadge brand={vehicle.brand} size="sm" />
                      </Box>
                    )}
                    <Box className="absolute top-2 right-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="min-h-7! h-7! px-2!"
                        aria-label={`Remover ${vehicle.brand} ${vehicle.model} da comparação`}
                        onClick={() => onRemove(vehicle.id)}
                      >
                        <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </Box>
                  </Box>

                  <Box>
                    <Heading level={3} className="text-base font-extrabold text-zinc-950">
                      {vehicle.brand} {vehicle.model}
                    </Heading>
                    <Text className="text-xs text-zinc-500">{vehicle.version || vehicle.category}</Text>
                  </Box>

                  <Box className="rounded-lg bg-zinc-950 p-3 text-white">
                    <Text className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Valor à vista
                    </Text>
                    <Text className="text-lg font-extrabold text-white">
                      {formatPriceBRL(vehicle.price)}
                    </Text>
                    <Text className="text-[11px] text-red-400">
                      ~{formatPriceBRL(Math.round(estimate.estimatedInstallment))}/mês (48x)
                    </Text>
                  </Box>

                  <DescriptionList className="divide-y divide-zinc-100 text-xs">
                    <Box className="flex justify-between py-1.5">
                      <DescriptionTerm className="text-zinc-500">Ano</DescriptionTerm>
                      <DescriptionDetails className="font-semibold text-zinc-900">
                        {vehicle.year}
                      </DescriptionDetails>
                    </Box>
                    <Box className="flex justify-between py-1.5">
                      <DescriptionTerm className="text-zinc-500">Km</DescriptionTerm>
                      <DescriptionDetails className="font-semibold text-zinc-900">
                        {formatKm(vehicle.km)}
                      </DescriptionDetails>
                    </Box>
                    <Box className="flex justify-between py-1.5">
                      <DescriptionTerm className="text-zinc-500">Câmbio</DescriptionTerm>
                      <DescriptionDetails className="font-semibold text-zinc-900">
                        {vehicle.transmission}
                      </DescriptionDetails>
                    </Box>
                    <Box className="flex justify-between py-1.5">
                      <DescriptionTerm className="text-zinc-500">Combustível</DescriptionTerm>
                      <DescriptionDetails className="font-semibold text-zinc-900">
                        {vehicle.fuel}
                      </DescriptionDetails>
                    </Box>
                    <Box className="flex justify-between py-1.5">
                      <DescriptionTerm className="text-zinc-500">Cor</DescriptionTerm>
                      <DescriptionDetails className="font-semibold text-zinc-900">
                        {vehicle.color}
                      </DescriptionDetails>
                    </Box>
                  </DescriptionList>

                  {vehicle.features.length > 0 && (
                    <Box className="flex flex-wrap gap-1">
                      {vehicle.features.slice(0, 4).map((feat) => (
                        <Badge key={feat} tone="neutral" appearance="soft">
                          {feat}
                        </Badge>
                      ))}
                    </Box>
                  )}
                </Box>

                {onSelectVehicle ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => {
                      onOpenChange(false);
                      onSelectVehicle(vehicle);
                    }}
                  >
                    Simular este carro
                  </Button>
                ) : (
                  <ButtonLink
                    href={`/estoque/${vehicle.slug}`}
                    variant="primary"
                    size="sm"
                    fullWidth
                    endIcon={<ExternalLinkIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Abrir ficha
                  </ButtonLink>
                )}
              </Card>
            );
          })}
        </Box>
      )}
    </Drawer>
  );
}
