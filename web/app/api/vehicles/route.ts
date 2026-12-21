import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { createVehicle, listVehicles } from "@/lib/inventory";
import { validateCreateVehicleInput } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("all") === "1";

  if (includeAll) {
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ vehicles: listVehicles({ includeSold: true }) });
  }

  return NextResponse.json({ vehicles: listVehicles({ includeSold: false }) });
}

export async function POST(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const validation = validateCreateVehicleInput(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const created = createVehicle(validation.data);
    return NextResponse.json({ vehicle: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao cadastrar veículo." }, { status: 400 });
  }
}
