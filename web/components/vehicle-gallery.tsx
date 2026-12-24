"use client";

import { useState } from "react";
import {
  Badge,
  Box,
  Button,
  ChevronLeftIcon,
  ChevronRightIcon,
  Img,
  Text,
} from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";

/**
 * Interactive multi-photo showroom gallery with keyboard/button navigation,
 * thumbnail strip, and BrandBadge fallback when no photos exist.
 */
export function VehicleGallery({
  images,
  brand,
  model,
  year,
  compact = false,
}: {
  images: string[];
  brand: string;
  model: string;
  year: string;
  compact?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = images.filter(Boolean);
  const total = safeImages.length;
  const boundedIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;
  const currentUrl = safeImages[boundedIndex];

  function handlePrev() {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  function handleNext() {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }

  return (
    <Box className="space-y-3">
      <Box
        className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black ${
          compact ? "aspect-[16/10]" : "h-72 sm:h-96"
        }`}
      >
        {currentUrl ? (
          <Img
            src={currentUrl}
            alt={`${brand} ${model} ${year} — foto ${boundedIndex + 1}`}
            fit="cover"
            className="h-full w-full"
          />
        ) : (
          <Box className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_40%,rgba(220,38,38,0.2),transparent_65%)] p-8 text-center">
            <BrandBadge brand={brand} size={compact ? "md" : "lg"} />
            <Text className="text-xs font-semibold uppercase tracking-widest text-zinc-300">
              {brand} {model} · {year}
            </Text>
            <Text className="text-xs text-zinc-500">
              Fotos reais disponíveis diretamente pelo WhatsApp da loja
            </Text>
          </Box>
        )}

        {total > 1 && (
          <>
            <Box className="absolute top-3 right-3">
              <Badge tone="neutral" appearance="solid">
                {boundedIndex + 1} / {total}
              </Badge>
            </Box>
            <Box className="absolute inset-y-0 left-2 flex items-center">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="min-h-9 min-w-9 rounded-full! bg-zinc-950/80! px-0! text-white! hover:bg-zinc-900!"
                aria-label="Foto anterior"
                onClick={handlePrev}
              >
                <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Box>
            <Box className="absolute inset-y-0 right-2 flex items-center">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="min-h-9 min-w-9 rounded-full! bg-zinc-950/80! px-0! text-white! hover:bg-zinc-900!"
                aria-label="Próxima foto"
                onClick={handleNext}
              >
                <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Box>
          </>
        )}
      </Box>

      {total > 1 && (
        <Box className="flex gap-2 overflow-x-auto pb-1">
          {safeImages.map((url, idx) => {
            const isSelected = idx === boundedIndex;
            return (
              <Button
                key={`${url}-${idx}`}
                type="button"
                variant="tertiary"
                size="sm"
                aria-label={`Ver foto ${idx + 1}`}
                aria-pressed={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg p-0! ${
                  isSelected
                    ? "border-2! border-red-600! ring-2 ring-red-600/30"
                    : "border-zinc-200! opacity-75 hover:opacity-100"
                }`}
              >
                <Img
                  src={url}
                  alt={`Miniatura ${idx + 1} de ${brand} ${model}`}
                  fit="cover"
                  className="h-full w-full"
                />
              </Button>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
