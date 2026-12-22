"use client";

import {
  Badge,
  Box,
  Button,
  CheckCheckIcon,
  CheckCircleIcon,
  ClockIcon,
  Text,
} from "@opalacorp/ametista";
import type { VehicleStatus } from "@/lib/types";

interface StatusMeta {
  label: string;
  hint: string;
  tone: "success" | "warning" | "neutral";
  activeButtonClass: string;
}

const STATUS_META: Record<VehicleStatus, StatusMeta> = {
  disponivel: {
    label: "Disponível",
    hint: "Visível na vitrine pública e liberado para atendimento.",
    tone: "success",
    activeButtonClass:
      "border-emerald-700! bg-emerald-600! text-white! ring-2 ring-emerald-500/30",
  },
  reservado: {
    label: "Reservado",
    hint: "Sinalizado em negociação ativa com cliente.",
    tone: "warning",
    activeButtonClass:
      "border-amber-600! bg-amber-500! text-zinc-950! ring-2 ring-amber-400/40",
  },
  vendido: {
    label: "Vendido",
    hint: "Ocultado automaticamente do catálogo público.",
    tone: "neutral",
    activeButtonClass:
      "border-zinc-950! bg-zinc-900! text-white! ring-2 ring-zinc-900/20",
  },
};

const INACTIVE_BUTTON_CLASS =
  "border-zinc-200! bg-white! text-zinc-600! hover:border-zinc-400! hover:bg-zinc-50! hover:text-zinc-950!";

function renderStatusIcon(status: VehicleStatus) {
  if (status === "disponivel") {
    return <CheckCircleIcon className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  if (status === "reservado") {
    return <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  return <CheckCheckIcon className="h-3.5 w-3.5" aria-hidden="true" />;
}

/**
 * Unambiguous visual status picker that highlights only the active vehicle status
 * with its semantic color and explains the public catalog effect.
 */
export function VehicleStatusControl({
  status,
  disabled = false,
  onChange,
}: {
  status: VehicleStatus;
  disabled?: boolean;
  onChange: (nextStatus: VehicleStatus) => void;
}) {
  const current = STATUS_META[status];
  const orderedStatuses: readonly VehicleStatus[] = [
    "disponivel",
    "reservado",
    "vendido",
  ];

  return (
    <Box className="space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
      <Box className="flex flex-wrap items-center justify-between gap-2">
        <Text className="text-xs font-bold uppercase tracking-wider text-zinc-600">
          Situação no pátio
        </Text>
        <Badge tone={current.tone} appearance="solid">
          Atual: {current.label}
        </Badge>
      </Box>

      <Text className="text-xs text-zinc-600">{current.hint}</Text>

      <Box className="grid grid-cols-3 gap-2">
        {orderedStatuses.map((item) => {
          const meta = STATUS_META[item];
          const isActive = item === status;
          return (
            <Button
              key={item}
              type="button"
              variant="tertiary"
              size="sm"
              aria-pressed={isActive}
              disabled={disabled || isActive}
              startIcon={renderStatusIcon(item)}
              className={
                isActive
                  ? `${meta.activeButtonClass} opacity-100!`
                  : INACTIVE_BUTTON_CLASS
              }
              onClick={() => onChange(item)}
            >
              {meta.label}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
}
