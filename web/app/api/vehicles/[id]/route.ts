import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { deleteVehicle, updateVehicle } from "@/lib/inventory";
import type { UpdateVehicleInput } from "@/lib/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = (await request.json()) as UpdateVehicleInput;
    const updated = updateVehicle(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Veículo não encontrado." }, { status: 404 });
    }
    return NextResponse.json({ vehicle: updated });
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const removed = deleteVehicle(id);
  if (!removed) {
    return NextResponse.json({ error: "Veículo não encontrado." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
