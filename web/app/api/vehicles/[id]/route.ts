import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { deleteVehicle, updateVehicle } from "@/lib/inventory";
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
  try {
    const body = await request.json();
    const validation = validateUpdateVehicleInput(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Sellers can only update vehicle negotiation status at the counter.
    if (session.role !== "admin") {
      const patchKeys = Object.keys(validation.data);
      if (patchKeys.length !== 1 || patchKeys[0] !== "status") {
        return NextResponse.json(
          { error: "Vendedores só podem atualizar o status do veículo." },
          { status: 403 }
        );
      }
    }

    const updated = updateVehicle(id, validation.data);
    if (!updated) {
      return NextResponse.json({ error: "Veículo não encontrado." }, { status: 404 });
    }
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
  const removed = deleteVehicle(id);
  if (!removed) {
    return NextResponse.json({ error: "Veículo não encontrado." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
