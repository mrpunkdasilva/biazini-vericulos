import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import { getServerSession } from "@/lib/auth";
import { deleteVehicle, getVehicleById, updateVehicle } from "@/lib/inventory";
import { validateUpdateVehicleInput } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const previous = getVehicleById(id);
  if (!previous) {
    return NextResponse.json({ error: "Veículo não encontrado." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const validation = validateUpdateVehicleInput(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Sellers can only update vehicle status and reservation attribution at the counter.
    if (session.role !== "admin") {
      const allowedSellerKeys = new Set(["status", "reservation"]);
      const patchKeys = Object.keys(validation.data);
      if (
        patchKeys.length === 0 ||
        patchKeys.some((key) => !allowedSellerKeys.has(key))
      ) {
        return NextResponse.json(
          { error: "Vendedores só podem atualizar status e reserva do veículo." },
          { status: 403 }
        );
      }
    }

    const patchData = { ...validation.data };
    if (patchData.status === "reservado") {
      patchData.reservation = {
        sellerEmail: session.email,
        sellerName: session.name,
        customerLabel: patchData.reservation?.customerLabel,
        notes: patchData.reservation?.notes,
        reservedAt: new Date().toISOString(),
        expiresAt: patchData.reservation?.expiresAt,
      };
    }

    const updated = updateVehicle(id, patchData);
    if (!updated) {
      return NextResponse.json({ error: "Veículo não encontrado." }, { status: 404 });
    }

    const statusChanged = previous.status !== updated.status;
    recordAuditLog({
      action: statusChanged ? "vehicle.status_changed" : "vehicle.updated",
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      entityType: "vehicle",
      entityId: updated.id,
      entityLabel: `${updated.brand} ${updated.model} (${updated.year})`,
      summary: statusChanged
        ? `Status alterado de ${previous.status} para ${updated.status}${
            updated.reservation?.customerLabel
              ? ` (cliente: ${updated.reservation.customerLabel})`
              : ""
          }`
        : `Cadastro atualizado por ${session.name}`,
    });

    return NextResponse.json({ vehicle: updated });
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito ao administrador." }, { status: 403 });
  }

  const { id } = await context.params;
  const target = getVehicleById(id);
  const removed = deleteVehicle(id);
  if (!removed || !target) {
    return NextResponse.json({ error: "Veículo não encontrado." }, { status: 404 });
  }

  recordAuditLog({
    action: "vehicle.deleted",
    actorEmail: session.email,
    actorName: session.name,
    actorRole: session.role,
    entityType: "vehicle",
    entityId: target.id,
    entityLabel: `${target.brand} ${target.model} (${target.year})`,
    summary: `Veículo excluído por ${session.name}`,
  });

  return NextResponse.json({ ok: true });
}
